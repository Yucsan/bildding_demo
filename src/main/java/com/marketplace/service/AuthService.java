package com.marketplace.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.marketplace.entity.PasswordResetToken;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.UserRole;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.PasswordResetTokenRepository;
import com.marketplace.repository.UserImageRepository;
import com.marketplace.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

	private final UserImageRepository userImageRepository;

	private final UserRepository userRepository;
	private final PasswordResetTokenRepository tokenRepo;
	private final EmailService emailService;
	private final PasswordEncoder passwordEncoder;

	public void forgotPassword(String email, String role) {
		User user = userRepository.findByEmailAndRole(email, UserRole.valueOf(role.toUpperCase()))
				.orElseThrow(() -> new BusinessException("No existe un usuario con ese correo en rol " + role));
		// Generar token y fecha de expiración (1 hora)
		String token = UUID.randomUUID().toString();
		Instant expiry = Instant.now().plus(1, ChronoUnit.HOURS);

		// Guardar en base de datos
		PasswordResetToken prt = new PasswordResetToken(token, expiry, user);
		tokenRepo.save(prt);

		// Enviar e-mail
		emailService.sendPasswordResetEmail(user, token);
	}

	public void resetPassword(String token, String newPassword) {
		PasswordResetToken prt = tokenRepo.findByToken(token)
				.orElseThrow(() -> new IllegalArgumentException("Token inválido"));
		if (Instant.now().isAfter(prt.getExpiryDate())) {
			throw new IllegalArgumentException("Token expirado");
		}

		// Actualizar contraseña y limpiar token
		User user = prt.getUser();
		user.setPassword(passwordEncoder.encode(newPassword));
		userRepository.save(user);
		tokenRepo.delete(prt);
	}
}
