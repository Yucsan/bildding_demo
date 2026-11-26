package com.marketplace.controller;

import java.io.BufferedReader;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import com.stripe.model.Account;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Transfer;
import com.stripe.net.Webhook;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;

//@RestController
@RequestMapping("/stripe")
@Slf4j
public class StripeWebhookController {

	@Value("${stripe.webhook.secret}")
	private String endpointSecret;

	@PostMapping("/webhook")
	public ResponseEntity<String> handleStripeWebhook(HttpServletRequest request) {
		StringBuilder payload = new StringBuilder();
		String sigHeader = request.getHeader("Stripe-Signature");

		try (BufferedReader reader = request.getReader()) {
			String line;
			while ((line = reader.readLine()) != null) {
				payload.append(line);
			}

			Event event = Webhook.constructEvent(payload.toString(), sigHeader, endpointSecret);

			switch (event.getType()) {
			case "account.updated" -> {
				Account account = (Account) event.getDataObjectDeserializer().getObject().orElse(null);
				if (account != null) {
					log.info("⚙️ Cuenta Stripe actualizada: {}", account.getId());
					// Aquí podrías actualizar el estado del usuario
				}
			}
			case "payment_intent.succeeded" -> {
				PaymentIntent intent = (PaymentIntent) event.getDataObjectDeserializer().getObject().orElse(null);
				if (intent != null) {
					log.info("✅ PaymentIntent exitoso: {}", intent.getId());
					// Aquí podrías confirmar el pago en tu sistema
				}
			}
			case "transfer.paid" -> {
				Transfer transfer = (Transfer) event.getDataObjectDeserializer().getObject().orElse(null);
				if (transfer != null) {
					log.info("💸 Transferencia pagada: {}", transfer.getId());
					// Aquí podrías enviar un mail al bidder por ejemplo
				}
			}
			default -> log.warn("📦 Evento no manejado: {}", event.getType());
			}

			return ResponseEntity.ok("Event recibido");
		} catch (Exception e) {
			log.error("❌ Error procesando webhook Stripe", e);
			return ResponseEntity.badRequest().body("Webhook error");
		}
	}
}
