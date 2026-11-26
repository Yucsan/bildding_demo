package com.marketplace.security;

import java.util.Collection;
import java.util.Collections;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.marketplace.entity.enums.UserRole;

import lombok.Getter;
import lombok.Setter;

/**
 * Custom user details class for authentication Modified to match User entity
 * with single role
 */
@Getter
@Setter
public class CustomUserDetails implements UserDetails {
	private final Long id;
	private final String username;
	private final String password;
	private final UserRole role;
	private final boolean validate;

	public CustomUserDetails(Long id, String username, String password, UserRole role, boolean validate) {
		this.id = id;
		this.username = username;
		this.password = password;
		this.role = role;
		this.validate = validate;
	}

	@Override
	public String getUsername() {
		return String.valueOf(id);
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + role.name()));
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