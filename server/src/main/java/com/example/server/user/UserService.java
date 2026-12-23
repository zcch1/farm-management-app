package com.example.server.user;

import java.util.Arrays;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.common.model.dto.ResponsePage;
import com.example.server.organization.OrganizationRepository;
import com.example.server.user.model.User;
import com.example.server.user.model.dto.RequestCreateUser;
import com.example.server.user.model.dto.RequestPatchPassword;
import com.example.server.user.model.dto.RequestUpdateUser;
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
        var org = orgRepo.selectById(body.organizationId());
        if (org == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        var uid = RandomId.get16();
        var newUser = new User(
            uid,
            body.organizationId(),
            body.email(),
            passwordEncoder.encode(body.password()),
            body.name(),
            null,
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

        List<ResponseUser> responseRows = repo.selectLimitedByOrganizationId(oid, size, size * page);

        return new ResponsePage<ResponseUser>(
            page,
            size,
            totalPages,
            totalRows,
            responseRows
        );
    }

    public ResponseUser readUser(String uid) {
        return repo.selectById(uid);
    }

    public ResponseUser readOrganizationAdmin(String oid) {
        return repo.selectAdminByOrganizationId(oid);
    }

    public ResponseUser update(String uid, RequestUpdateUser body) {
        boolean hasVal = Arrays.stream(body.getClass().getRecordComponents()).anyMatch(component -> {
            try {
                return component.getAccessor().invoke(body) != null;
            } catch(Exception e) {
                throw new RuntimeException(e);
            }
        });
        if (hasVal) {
            var user = new User(uid, body.organizationId(), body.email(), null, body.name(), body.role(), null, null);
            int res = repo.updateById(user);
            if (res == 0) return null;
        }

        return repo.selectById(uid);
    }

    public int updatePassword(String uid, RequestPatchPassword body) {
        var currentPassword = repo.selectPasswordById(uid);
        boolean matches = passwordEncoder.matches(body.currentPassword(), currentPassword);
        if (!matches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        var newPasswordHash = passwordEncoder.encode(body.newPassword());
        return repo.updatePasswordById(uid, newPasswordHash);
    }

    public ResponseUser updateOrganization(String uid, String oid) {
        return repo.updateOrganizationById(uid, oid);
    }

    public void delete(String id) {
        repo.deleteById(id);
    }
}
