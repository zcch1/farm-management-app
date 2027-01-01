package com.example.server.auth;


import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.auth.model.Session;
import com.example.server.auth.model.dto.RequestAuthLogin;
import com.example.server.user.UserRepository;
import com.example.server.user.model.UserRole;
import com.example.server.user.model.dto.ResponseUser;

@Service 
public class AuthService {
    private final AuthRepository repo;
    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
        AuthRepository repo,
        UserRepository userRepo,
        PasswordEncoder passwordEncoder
    ) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    // PERF: use a progressive throttling with Redis would be better.
    // Lock the response and throw the 401 status.
    private void loginLockout() {
        try {
            Thread.sleep(1000);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
    }

    @Transactional()
    public String login(RequestAuthLogin req, boolean isConsole) {
        // Validate the user login tokens.
        var user = userRepo.selectByEmail(req.email());
        if (user == null) loginLockout();

        boolean matches = passwordEncoder.matches(req.password(), user.getPassword());
        if (!matches) loginLockout();

        // Validate the platform and the user role.
        if (isConsole && user.getRole() != UserRole.ROOT) loginLockout();
        if (!isConsole && user.getRole() == UserRole.ROOT) loginLockout();

        // Invalidate the old sessions and create a new one.
        repo.deleteSessionByUserId(user.getId());
        var session = new Session(user.getId());
        repo.insertSession(session);

        return session.getId();
    }

    // TODO: calculate the hash of the session id,
    // then set it as the SESSION_ID in cookie.
    // But maybe it's not a good idea, let's talk about this later.
    public void logout(String sid) {
        if (sid == null) return;
        repo.deleteSession(sid);
    }
}
