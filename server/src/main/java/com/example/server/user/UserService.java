package com.example.server.user;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.common.model.dto.ResponsePage;
import com.example.server.organization.OrganizationRepository;
import com.example.server.user.model.User;
import com.example.server.user.model.UserRole;
import com.example.server.user.model.dto.RequestCreateUser;
import com.example.server.user.model.dto.RequestPatchPassword;
import com.example.server.user.model.dto.RequestUpdateUser;
import com.example.server.user.model.dto.ResponseMe;
import com.example.server.user.model.dto.ResponseUser;
import com.example.server.utils.RandomId;

@Service
public class UserService {
    private final UserRepository repo;
    private final OrganizationRepository orgRepo;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserRepository repo,
        OrganizationRepository orgRepo,
        PasswordEncoder passwordEncoder
    ) {
        this.repo = repo;
        this.orgRepo = orgRepo;
        this.passwordEncoder = passwordEncoder;
    }

    // PERF: the service layer should only response entities?
    // Or DTO is also okay?

    // Query the organization before inserting to validate
    // the existance of the organization.
    // NOTE: it's unnecessary to optmize the single one more
    // query, because pg CTE introduces too much complexity.
    public void create(RequestCreateUser body)  {
        if (body.role() == UserRole.USER) {
            var org = orgRepo.selectById(body.organizationId());
            if (org == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            }
        }

        var uid = RandomId.get16();
        var newUser = new User(
            uid,
            body.organizationId(),
            body.email(),
            passwordEncoder.encode(body.password()),
            body.name(),
            body.role(),
            null,
            null
        );
        String returnedUid = repo.insert(newUser);
        if (returnedUid == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    public ResponsePage<ResponseUser> readListByOrganizationId(
        String oid,
        int size,
        int page
    ) {
        int totalRows = repo.selectCountByOrganizationId(oid);

        int mod = totalRows % size;
        int div = totalRows / size;
        int totalPages = mod == 0 ? div : (div + 1);

        List<ResponseUser> responseRows = repo.selectLimitedByOrganizationId(oid, size, size * page, UserRole.USER);

        return new ResponsePage<ResponseUser>(
            page,
            size,
            totalPages,
            totalRows,
            responseRows
        );
    }

    public ResponsePage<ResponseUser> readCollectors(int size, int page) {
        int totalRows = repo.selectCollectorCount();

        int mod = totalRows % size;
        int div = totalRows / size;
        int totalPages = mod == 0 ? div : (div + 1);

        List<ResponseUser> responseRows = repo.selectLimitedByOrganizationId(null, size, size * page, UserRole.COLLECTOR);

        return new ResponsePage<ResponseUser>(
            page,
            size,
            totalPages,
            totalRows,
            responseRows
        );
        
    }

    public ResponseMe readMe(String uid) {
        return repo.selectMyByUid(uid);
    }

    public ResponseUser readOrganizationAdmin(String oid) {
        return repo.selectAdminByOrganizationId(oid);
    }

    @Transactional
    public void update(String uid, RequestUpdateUser body) {
        var user = repo.selectById(uid);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        // Only the ROOT can assign the ADMIN of an organization.
        // But every account can call this API, so we validate the user role
        // inside of this endpoint service layer instead of using the `PreAuthorize`.
        Authentication auth = SecurityContextHolder
            .getContext()
            .getAuthentication();
        UserRole currentRole = auth.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .findFirst()
            .map(s -> UserRole.valueOf(s.substring("ROLE_".length())))
            .orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED)
            );

        if (body.role() == UserRole.ADMIN && currentRole != UserRole.ROOT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        if (body.role() == UserRole.ADMIN) {
            repo.updateRoleById(uid, UserRole.ADMIN);
            repo.updateRoleToUserByNewAdminId(uid);
            return;
        }

        // If it's not updating the user role, then we need to distinguish
        // the ROOT, ADMIN and the USER, COLLECTOR.
        // USER and COLLECTOR are not allowed to change others profiles.
        String currentUid = auth.getName();
        if (
            (currentRole == UserRole.USER || currentRole == UserRole.COLLECTOR) &&
            currentUid != uid
        ) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        // If the request contains the role field, we just ignore it.
        if (body.email() != null || body.name() != null) {
            var newUser = new User(uid, body.organizationId(), body.email(), null, body.name(), null, null, null);

            int row = repo.updateById(newUser);
            if (row == 0) throw new ResponseStatusException(HttpStatus.CONFLICT);
            return;
        }
    }

    public int updatePassword(String uid, RequestPatchPassword body) {
        String currentPassword = repo.selectPasswordById(uid);
        if (currentPassword == null) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR);
        }

        boolean matches = passwordEncoder.matches(body.currentPassword(), currentPassword);
        if (!matches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        var newPasswordHash = passwordEncoder.encode(body.newPassword());
        return repo.updatePasswordById(uid, newPasswordHash);
    }

    // public ResponseUser updateOrganization(String uid, String oid) {
    //     return repo.updateOrganizationById(uid, oid);
    // }

    public void delete(String id) {
        repo.deleteById(id);
    }
}
