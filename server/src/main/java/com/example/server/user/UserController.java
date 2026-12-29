package com.example.server.user;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.common.model.dto.ResponsePage;
import com.example.server.user.model.UserRole;
import com.example.server.user.model.dto.RequestCreateUser;
import com.example.server.user.model.dto.RequestPatchPassword;
import com.example.server.user.model.dto.RequestUpdateUser;
import com.example.server.user.model.dto.ResponseMe;
import com.example.server.user.model.dto.ResponseUser;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@Controller
@EnableMethodSecurity
@RequestMapping("/api/user")
public class UserController {
    private final UserService serv;

    public UserController(UserService serv) {
        this.serv = serv;
    }

    @PreAuthorize("hasAnyRole('ROOT')")
    @PostMapping
    public ResponseEntity<ResponseUser> postUser(@Valid @RequestBody RequestCreateUser body) {
        if (body.role() == UserRole.ROOT || body.role() == UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        if (body.role() == UserRole.USER && body.organizationId().length() != 16) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        serv.create(body);
        return ResponseEntity.created(null).build();
    }

    @GetMapping("/me")
    public ResponseEntity<ResponseMe> getMe(Authentication auth) {
        // `getName()` is the shortcut of returning the `String` typed `getPrincipal()`.
        var me = serv.readMe(auth.getName());
        if (me == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok(me);
    }

    // ADMIN can know all the farmers (USER) of the organization,
    // and he can also get the COLLECTOR list.
    @PreAuthorize("hasAnyRole('ROOT', 'ADMIN')")
    @GetMapping("/list")
    public ResponseEntity<ResponsePage<ResponseUser>> getList(
        @RequestParam(required = true) String oid,
        @RequestParam(required = true) int size,
        @RequestParam(required = true) int page,
        Authentication auth
    ) {
        if (size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (page < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        if (oid.length() != 16) return ResponseEntity.badRequest().build();

        String uid = auth.getName();
        return ResponseEntity.ok(serv.readListByOrganizationId(uid, oid, size, page));
    }

    @PreAuthorize("hasAnyRole('ROOT', 'ADMIN')")
    @GetMapping("/collector/list")
    public ResponseEntity<ResponsePage<ResponseUser>> getCollectorList(
        @RequestParam(required = true) int size,
        @RequestParam(required = true) int page
    ) {
        if (size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (page < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        return ResponseEntity.ok(serv.readCollectors(size, page));
    }

    // Every role could do this, but we constraint the details
    // of what they can update.
    @PatchMapping("/{uid}")
    public ResponseEntity<ResponseUser> patch(
        @PathVariable String uid,
        @Valid @RequestBody RequestUpdateUser body,
        Authentication auth
    ) {
        String currentId = auth.getName();
        serv.update(currentId, uid, body);
        return ResponseEntity.ok().build();
    }

    // Change password when the user is "logged in".
    // PERF: not used yet.
    @PatchMapping("/password")
    public ResponseEntity<Void> patchPassword(
        @Valid @RequestBody RequestPatchPassword body,
        HttpServletRequest req,
        HttpServletResponse res,
        Authentication auth
    ) {
        String currentId = auth.getName();

        int rows = serv.updatePassword(currentId, body);
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        // Clear the session and related context when the password is changed.
        new SecurityContextLogoutHandler().logout(req, res, auth);
        return ResponseEntity.ok(null);
    }

    // TODO: allowing this update.
    // @PatchMapping("/{uid}/organization/{oid}")
    // public ResponseEntity<ResponseUser> updateOrganization(
    //     @PathVariable String uid,
    //     @PathVariable String oid
    // ) {
    //     var user = serv.updateOrganization(uid, oid);
    //     if (user == null) {
    //         throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    //     }
    //     return ResponseEntity.ok(user);
    // }

    @PreAuthorize("hasAnyRole('ROOT')")
    @DeleteMapping("/{uid}")
    public ResponseEntity<Void> delete(@PathVariable String uid) {
        serv.delete(uid);
        return ResponseEntity.noContent().build();
    }
}
