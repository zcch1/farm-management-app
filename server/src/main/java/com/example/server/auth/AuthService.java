package com.example.server.auth;


import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.server.auth.model.dto.RequestAuthLogin;
import com.example.server.user.UserRepository;
import com.example.server.user.model.dto.ResponseUser;

@Service 
public class AuthService {
    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    // PERF: use a progressive throttling with Redis would be better.
    private void loginLockout() {
        try {
            Thread.sleep(1000);
        } catch (Exception e) {
            System.err.println(e);
        }
    }

    public ResponseUser validateUser(RequestAuthLogin req) {
        var user = userRepo.selectByEmail(req.email());
        if (user == null) {
            loginLockout();
            return null;
        }

        boolean matches = passwordEncoder.matches(req.password(), user.getPassword());
        if (!matches) {
            loginLockout();
            return null;
        }

        return new ResponseUser(
            user.getId(),
            user.getOrganizationId(),
            user.getEmail(),
            user.getName(),
            user.getRole(),
            user.getCreatedAt());
    }
}
