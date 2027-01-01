package com.example.server.config.filters;

import java.io.IOException;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.auth.AuthRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthFilter extends OncePerRequestFilter {
    private final Set<String> EXCEPTED_PATHS = Set.of(
        "/api/auth/console/login",
        "/api/auth/user/login"
    );

    private final AuthRepository repo;
    public AuthFilter(AuthRepository repo) {
        this.repo = repo;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        return EXCEPTED_PATHS.contains(req.getServletPath());
    }

    // TODO: why this seems been called for multiple times?
    // TODO: wtf logout api responses 401?
    @Override
    protected void doFilterInternal(
        HttpServletRequest req,
        HttpServletResponse res,
        FilterChain chain
    ) throws IOException, ServletException {
        // Parse the session id from cookie.
        HttpServletRequest httpRequest = (HttpServletRequest)req;

        Cookie[] cookies = httpRequest.getCookies();
        if (cookies == null) {
            ((HttpServletResponse)res).sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        String sid = null;
        for (Cookie c : cookies) {
            if ("SESSION_ID".equals(c.getName())) {
                sid = c.getValue();
                break;
            }
        }
        if (sid == null) {
            ((HttpServletResponse)res).sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        // Validate the session id.
        var context = repo.selectValidatedAuthContextBySessionId(sid);
        if (context == null) {
            ((HttpServletResponse)res).sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        // Generate the authentication context and set it to spring security.
        var auth = new UsernamePasswordAuthenticationToken(
            context.id(),
            null,
            List.of(new SimpleGrantedAuthority("ROLE_" + context.role()))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);;
        
        chain.doFilter(req, res);
    }
}
