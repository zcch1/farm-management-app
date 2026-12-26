package com.example.server.auth;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.auth.model.dto.RequestAuthLogin;
import com.example.server.user.model.UserRole;
import com.example.server.user.model.dto.ResponseUser;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController 
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService serv;
    // private final int MAX_EXPIRATION_TIME = 24 * 60 * 60;

    public AuthController(AuthService serv) {
        this.serv = serv;
    }

    @PostMapping("/console/login")
    public ResponseEntity<ResponseUser> consoleLogin(
        @Valid @RequestBody RequestAuthLogin body,
        HttpServletRequest req,
        HttpServletResponse res
    ) {
        var user = serv.validateUser(body);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        if (user.role() != UserRole.ROOT) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        HttpSession oldSession = req.getSession(false);
        if (oldSession != null) oldSession.invalidate();

        HttpSession session = req.getSession(true);
        session.setAttribute("userId", user.id());

        // Setup the authentication context.
        var auth = new UsernamePasswordAuthenticationToken(
            user.id(),
            null,
            List.of(new SimpleGrantedAuthority("ROLE_" + user.role()))
        );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);

        new HttpSessionSecurityContextRepository()
            .saveContext(context, req, res);

        return ResponseEntity.ok(user);
    }
    
    @PostMapping("/user/login")
    public ResponseEntity<ResponseUser> login(
        @Valid @RequestBody RequestAuthLogin body,
        HttpServletRequest req,
        HttpServletResponse res
    ) {
        var user = serv.validateUser(body);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        HttpSession oldSession = req.getSession(false);
        if (oldSession != null) oldSession.invalidate();

        HttpSession session = req.getSession(true);
        session.setAttribute("userId", user.id());

        // Setup the authentication context.
        var auth = new UsernamePasswordAuthenticationToken(
            user.id(),
            null,
            List.of(new SimpleGrantedAuthority("ROLE_" + user.role()))
        );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);

        new HttpSessionSecurityContextRepository()
            .saveContext(context, req, res);

        return ResponseEntity.ok(user);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest req) {
        HttpSession session = req.getSession(false);
        if (session != null) session.invalidate();
        return ResponseEntity.noContent().build();
    }

    // TODO: reset password when the user not logged in.
}
