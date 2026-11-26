package com.marketplace.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.StripeAccountStatusDTO;
import com.marketplace.entity.User;
import com.marketplace.repository.UserRepository;
import com.marketplace.service.StripeService;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;
import com.stripe.model.AccountLink;
import com.stripe.param.AccountCreateParams;
import com.stripe.param.AccountLinkCreateParams;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/stripe")
@RequiredArgsConstructor
public class StripeController {

	private final StripeService stripeService;
	private final UserRepository userRepository;

	@GetMapping("/account/status/{userId}")
	public ResponseEntity<StripeAccountStatusDTO> getAccountStatus(@PathVariable Long userId) throws StripeException {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

		StripeAccountStatusDTO status = stripeService.getStripeAccountStatus(user.getStripeAccountId());
		return ResponseEntity.ok(status);
	}

	// ✅ MÉTODO NUEVO QUE CAUSABA EL STACKOVERFLOWERROR
	@GetMapping("/connect-link/{userId}")
	public ResponseEntity<?> createConnectLink(@PathVariable Long userId) {
		try {
			// 1. Obtener el usuario
			User user = userRepository.findById(userId)
					.orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

			// 2. Si no tiene cuenta Stripe, se crea
			if (user.getStripeAccountId() == null || user.getStripeAccountId().isEmpty()) {
				AccountCreateParams params = AccountCreateParams.builder().setType(AccountCreateParams.Type.EXPRESS)
						.setCountry("ES").setEmail(user.getEmail())
						.setCapabilities(AccountCreateParams.Capabilities.builder()
								.setCardPayments(AccountCreateParams.Capabilities.CardPayments.builder()
										.setRequested(true).build())
								.setTransfers(
										AccountCreateParams.Capabilities.Transfers.builder().setRequested(true).build())
								.build())
						.build();

				Account account = Account.create(params);
				user.setStripeAccountId(account.getId());
				userRepository.save(user);
			}

			// 3. Crear el link de onboarding
			AccountLinkCreateParams linkParams = AccountLinkCreateParams.builder().setAccount(user.getStripeAccountId())
					.setRefreshUrl("http://localhost:3000/stripe/error")
					.setReturnUrl("http://localhost:3000/stripe/completado")
					.setType(AccountLinkCreateParams.Type.ACCOUNT_ONBOARDING).build();

			AccountLink link = AccountLink.create(linkParams);

			Map<String, String> response = new HashMap<>();
			response.put("url", link.getUrl());

			return ResponseEntity.ok(response);

		} catch (Exception e) {
			log.error("Error al generar enlace de conexión", e);
			return ResponseEntity.status(500).body("Error al generar enlace de conexión: " + e.getMessage());
		}
	}

}
