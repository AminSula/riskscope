package com.riskscope.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Runs before every request. If the request has "Authorization: Bearer <token>" and the token is
 * valid, it tells Spring Security who the user is. The *principal* is just the user id (a Long),
 * so a controller can ask for it with {@code @AuthenticationPrincipal Long userId}.
 *
 * If there's no valid token we do nothing here; SecurityConfig then answers 401 for protected URLs.
 */
@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    // Spring passes in the token service
    public JwtFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    // Runs once per request: a valid token marks the request as coming from that user
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            jwtService.userIdFrom(header.substring(7)).ifPresent(userId -> {
                var auth = new UsernamePasswordAuthenticationToken(userId, null, List.of());
                SecurityContextHolder.getContext().setAuthentication(auth);
            });
        }
        chain.doFilter(request, response);
    }
}
