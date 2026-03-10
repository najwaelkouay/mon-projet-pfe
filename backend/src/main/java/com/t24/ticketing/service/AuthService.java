package com.t24.ticketing.service;

import com.t24.ticketing.dto.AuthRequest;
import com.t24.ticketing.dto.AuthResponse;
import com.t24.ticketing.security.CustomUserDetails;
import com.t24.ticketing.security.CustomUserDetailsService;
import com.t24.ticketing.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;

    public AuthResponse authenticate(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()));

        CustomUserDetails user = (CustomUserDetails) userDetailsService.loadUserByUsername(request.getUsername());
        String jwtToken = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .role(user.getAuthorities().iterator().next().getAuthority())
                .build();
    }
}
