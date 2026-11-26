package com.marketplace.security;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.marketplace.entity.User;
import com.marketplace.entity.enums.UserRole;
import com.marketplace.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {
	private final UserRepository userRepository;

	public UserDetails loadUserByUsername(String composite) throws UsernameNotFoundException {
		String[] parts = composite.split("\\|");
		if (parts.length != 2)
			throw new UsernameNotFoundException("Bad credentials");

		String email = parts[0];
		UserRole role = UserRole.valueOf(parts[1]);

		User user = userRepository.findByEmailAndRole(email, role)
				.orElseThrow(() -> new UsernameNotFoundException("Bad credentials"));
		return new CustomUserDetails(user.getId(), user.getEmail(), user.getPassword(), user.getRole(),
				user.isValidate());
	}

	public UserDetails loadUserById(Long id) {
		User user = userRepository.findById(id).orElseThrow(() -> new UsernameNotFoundException("Not found"));
		return new CustomUserDetails(user.getId(), user.getEmail(), user.getPassword(), user.getRole(),
				user.isValidate());
	}
}