package com.example.server.user;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.auth.AuthRepository;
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
    private final AuthRepository authRepo;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserRepository repo,
        OrganizationRepository orgRepo,
        AuthRepository authRepo,
        PasswordEncoder passwordEncoder
    ) {
        this.repo = repo;
        this.orgRepo = orgRepo;
        this.authRepo = authRepo;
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
        String uid,
        String oid,
        int size,
        int page
    ) {
        // Disallow the ADMIN to query other organizations' user lists.
        var actor = repo.selectById(uid);
        if (actor == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        if (actor.organizationId() != oid && actor.role() != UserRole.ROOT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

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
        return repo.selectMeByUid(uid);
    }

    public ResponseUser readOrganizationAdmin(String oid) {
        return repo.selectAdminByOrganizationId(oid);
    }

    @Transactional
    public void update(String currentId, String uid, RequestUpdateUser body) {
        var actor = repo.selectById(currentId);
        if (actor == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        if (!currentId.equals(uid) && actor.role() != UserRole.ROOT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        var target = repo.selectById(uid);
        if (target == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        // Role changes:
        // - Only ROOT can change roles.
        // - ROOT cannot change own role.
        if (body.role() != null) {
            if (actor.role() != UserRole.ROOT) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN);
            }
            if (currentId.equals(uid)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN);
            }
        }

        if (body.role() == UserRole.ADMIN) {
            repo.updateRoleById(uid, UserRole.ADMIN);
            repo.updateOldAdminToUser(uid);
            // Invalidate the logged in users because their roles are changed.
            // So the behavoir should be like when a user's role is changed by ROOT,
            // they have to log in again.
            authRepo.deleteSessionByUserId(uid);
            return;
        }

        if (body.email() != null || body.name() != null) {
            var newUser = new User(uid, null, body.email(), null, body.name(), null, null, null);
            int rows = repo.updateByUser(newUser);
            if (rows == 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            }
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

    public void delete(String uid) {
        authRepo.deleteSessionByUserId(uid);
        repo.deleteById(uid);
    }
}
