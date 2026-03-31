package com.t24.ticketing.security;

import com.t24.ticketing.entity.Utilisateur;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
public class CustomUserDetails implements UserDetails {

    private final Utilisateur utilisateur;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> authorities = new ArrayList<>();
        
        // Add Role (Prefix with ROLE_ for hasRole checks)
        authorities.add(new SimpleGrantedAuthority("ROLE_" + utilisateur.getRole().getLabel()));
        
        // Add Privileges
        if (utilisateur.getRole().getPrivileges() != null) {
            authorities.addAll(utilisateur.getRole().getPrivileges().stream()
                    .map(p -> new SimpleGrantedAuthority(p.getName()))
                    .collect(Collectors.toList()));
        }
        
        return authorities;
    }

    public Integer getId() {
        return utilisateur.getId();
    }

    public Integer getAgenceId() {
        return utilisateur.getAgence().getId();
    }
    
    public Integer getDomaineId() {
        return utilisateur.getDomaine() != null ? utilisateur.getDomaine().getId() : null;
    }

    @Override
    public String getPassword() {
        return utilisateur.getPasswordHash();
    }

    @Override
    public String getUsername() {
        return utilisateur.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
