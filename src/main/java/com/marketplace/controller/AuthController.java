package com.marketplace.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.AuthRequest;
import com.marketplace.dto.AuthResponse;
import com.marketplace.security.CustomUserDetails;
import com.marketplace.security.JwtTokenProvider;
import com.marketplace.service.AuthService;

import lombok.AllArgsConstructor;

@RestController
@RequestMapping("/auth")
@AllArgsConstructor
public class AuthController {

	private final AuthenticationManager authenticationManager;
	private final JwtTokenProvider tokenProvider;
	private final AuthService authService;

	@PostMapping("/login")
	public ResponseEntity<?> authenticateUser(@RequestBody AuthRequest loginRequest) {
		try {
			String principal = loginRequest.getEmail() + "|" + loginRequest.getRole().name();
			Authentication authentication = authenticationManager
					.authenticate(new UsernamePasswordAuthenticationToken(principal, loginRequest.getPassword()));

			SecurityContextHolder.getContext().setAuthentication(authentication);
			CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

			// Verificamos si el usuario está validado
			if (!userDetails.isValidate()) {
				return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Cuenta no validada.");
			}

			String token = tokenProvider.generateToken(authentication);

			return ResponseEntity.ok(new AuthResponse(token, userDetails));
		} catch (Exception ex) {
			ex.printStackTrace();
			return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Credenciales inválidas");
		}
	}

	@GetMapping("/check")
	public ResponseEntity<Boolean> isAuthenticated() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		boolean isAuthenticated = authentication != null && authentication.isAuthenticated()
				&& !"anonymousUser".equals(authentication.getPrincipal());

		return ResponseEntity.ok(isAuthenticated);
	}

	@PostMapping("/forgot-password")
	public ResponseEntity<Void> forgotPassword(@RequestBody Map<String, String> body) {
		authService.forgotPassword(body.get("email"), body.get("role"));
		return ResponseEntity.ok().build();
	}

	@PostMapping("/reset-password")
	public ResponseEntity<Void> resetPassword(@RequestBody ResetPasswordRequest req) {
		authService.resetPassword(req.getToken(), req.getNewPassword());
		return ResponseEntity.ok().build();
	}

	public static class ResetPasswordRequest {
		private String token;
		private String newPassword;

		public String getToken() {
			return token;
		}

		public void setToken(String token) {
			this.token = token;
		}

		public String getNewPassword() {
			return newPassword;
		}

		public void setNewPassword(String newPassword) {
			this.newPassword = newPassword;
		}
	}
}
