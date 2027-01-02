package com.example.server.auth;

import java.util.Arrays;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.auth.model.dto.RequestAuthLogin;
import com.example.server.user.model.dto.ResponseUser;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController 
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService serv;
    // private final int MAX_EXPIRATION_TIME = 24 * 60 * 60;

    public AuthController(AuthService serv) {
        this.serv = serv;
    }

    private void setSessionId(HttpServletResponse res, String sid) {
        ResponseCookie cookie = ResponseCookie.from("SESSION_ID", sid)
            .path("/")
            .maxAge(60 * 60 * 24)
            .secure(true)
            .httpOnly(true)
            .sameSite("lax")
            .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
    private void clearSessionId(HttpServletResponse res) {
        ResponseCookie cookie = ResponseCookie.from("SESSION_ID", "")
            .path("/")
            .maxAge(0)
            .secure(true)
            .httpOnly(true)
            .sameSite("lax")
            .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    @PostMapping("/console/login")
    public ResponseEntity<ResponseUser> consoleLogin(
        @Valid @RequestBody RequestAuthLogin body,
        HttpServletRequest req,
        HttpServletResponse res
    ) {
        String sid = serv.login(body, true);
        // TODO: calculate the hash of the session id,
        // then set it as the SESSION_ID in cookie.
        // But maybe it's not a good idea, let's talk about this later.
        setSessionId(res, sid);

        // Don't respond the user, this endpoint is used for authentication only.
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/user/login")
    public ResponseEntity<ResponseUser> login(
        @Valid @RequestBody RequestAuthLogin body,
        HttpServletRequest req,
        HttpServletResponse res
    ) {
        String sid = serv.login(body, false);
        setSessionId(res, sid);
        
        return ResponseEntity.ok().build();
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        HttpServletRequest req,
        HttpServletResponse res
    ) {
        Cookie[] cookies = req.getCookies();
        if (cookies == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        String sid = null;
        for (Cookie c : cookies) {
            if ("SESSION_ID".equals(c.getName())) {
                sid = c.getValue();
                break;
            }
        }
        serv.logout(sid);

        clearSessionId(res);
        return ResponseEntity.noContent().build();
    }

    // TODO: reset password when the user not logged in.
}
