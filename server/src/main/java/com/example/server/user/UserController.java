package com.example.server.user;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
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
import com.example.server.user.model.dto.RequestCreateUser;
import com.example.server.user.model.dto.RequestPatchPassword;
import com.example.server.user.model.dto.RequestUpdateUser;
import com.example.server.user.model.dto.ResponseUser;

import jakarta.validation.Valid;

@Controller
@RequestMapping("/api/user")
public class UserController {
    private final UserService serv;

    public UserController(UserService serv) {
        this.serv = serv;
    }

    @PostMapping
    public ResponseEntity<ResponseUser> postUser(@Valid @RequestBody RequestCreateUser body) {
        var resp = serv.create(body);
        if (resp == null) return ResponseEntity.status(409).build();
        return ResponseEntity.created(null).body(resp);
    }

    @GetMapping("/me")
    public ResponseEntity<ResponseUser> getMe(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        var userId = auth.getName();
        var me = serv.readUser(userId);
        if (me == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok(me);
    }

    // TODO: by role?
    @GetMapping("/list")
    public ResponseEntity<ResponsePage<ResponseUser>> getList(
        @RequestParam(required = true) String oid,
        @RequestParam(required = true) int size,
        @RequestParam(required = true) int page
    ) {
        if (oid.length() != 16) return ResponseEntity.badRequest().build();
        return ResponseEntity.ok(serv.readListByOrganizationId(oid, size, page));
    }

    @PatchMapping("/{uid}")
    public ResponseEntity<ResponseUser> patch(
        @PathVariable String uid,
        @Valid @RequestBody RequestUpdateUser body
    ) {
        var resp = serv.update(uid, body);
        if (resp == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(resp);
    }

    // Change password when the user is logged in.
    @PatchMapping("/{id}/password")
    public ResponseEntity<Void> patchPassword(
        @PathVariable String id,
        @Valid @RequestBody RequestPatchPassword body
    ) {
        int rows = serv.updatePassword(id, body);
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        return ResponseEntity.ok(null);
    }

    @PatchMapping("/{uid}/organization/{oid}")
    public ResponseEntity<ResponseUser> updateOrganization(
        @PathVariable String uid,
        @PathVariable String oid
    ) {
        var user = serv.updateOrganization(uid, oid);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/{uid}")
    public ResponseEntity<Void> delete(@PathVariable String uid) {
        serv.delete(uid);
        return ResponseEntity.noContent().build();
    }
}
