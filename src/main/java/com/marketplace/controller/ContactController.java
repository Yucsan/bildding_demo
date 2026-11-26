package com.marketplace.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ContactRequestDTO;
import com.marketplace.service.EmailService;
import com.marketplace.service.RecaptchaService;

import lombok.AllArgsConstructor;

@RestController
@RequestMapping("/contact")
@AllArgsConstructor

public class ContactController {

	private final RecaptchaService recaptchaService;
	private final EmailService emailService;

	@PostMapping
	public ResponseEntity<Map<String, Object>> receiveContact(@RequestBody ContactRequestDTO request) {
		// 1) Verificar captcha
		if (!recaptchaService.verifyToken(request.getCaptchaToken())) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("ok", false, "error", "Captcha no válido"));
		}

		// 2) Enviar formulario de contacto
		emailService.sendContactForm(request);

		// 3) Responder OK
		return ResponseEntity.ok(Map.of("ok", true));
	}
}