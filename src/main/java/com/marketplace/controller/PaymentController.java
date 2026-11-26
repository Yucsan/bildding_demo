package com.marketplace.controller;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.PaymentSetupRequest;
import com.marketplace.dto.ReservationRequestDTO;
import com.marketplace.dto.UpdatePaymentDTO;
import com.marketplace.dto.request.ManualPaymentDTO;
import com.marketplace.dto.request.PaymentConfirmationDTO;
import com.marketplace.dto.request.PaymentRequestDTO;
import com.marketplace.dto.request.PaymentResponseDTO;
import com.marketplace.entity.ProjectPayments;
import com.marketplace.entity.enums.TransactionType;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.ProjectPaymentsRepository;
import com.marketplace.repository.UserRepository; // ✅ AGREGADO
import com.marketplace.service.PaymentService;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;

import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/payments")
public class PaymentController {

	@Autowired
	private PaymentService paymentService;

	@Autowired // ✅ AGREGADO
	private ProjectPaymentsRepository projectPaymentsRepository;

	@Autowired // ✅ AGREGADO - ESTA ERA LA INYECCIÓN FALTANTE
	private UserRepository userRepository;

	@PostMapping("/create-intent")
	public ResponseEntity<PaymentResponseDTO> createPaymentIntent(@RequestBody PaymentRequestDTO request)
			throws StripeException {
		PaymentResponseDTO response = paymentService.createPaymentIntent(request.getPaymentId());
		return ResponseEntity.ok(response);
	}

	@PostMapping("/confirm")
	public ResponseEntity<?> confirmPayment(@RequestBody PaymentConfirmationDTO request) {
		try {
			log.info("💳 Confirmación recibida:\nProject: {}\nPaymentIntent: {}\nEstado: {}", request.getProjectId(),
					request.getPaymentIntentId(), request.getStatus());

			// 1. Consultar el PaymentIntent desde Stripe
			PaymentIntent intent = PaymentIntent.retrieve(request.getPaymentIntentId());

			// 2. Obtener projectPaymentId desde metadata
			String paymentIdStr = intent.getMetadata().get("projectPaymentId");
			if (paymentIdStr == null) {
				return ResponseEntity.badRequest().body("projectPaymentId no presente en metadata");
			}

			Long paymentId = Long.parseLong(paymentIdStr);
			ProjectPayments payment = paymentService.getPaymentsByProjectId(request.getProjectId()).stream()
					.filter(p -> p.getId().equals(paymentId)).findFirst()
					.orElseThrow(() -> new EntityNotFoundException("Pago no encontrado: " + paymentId));

			BigDecimal amount = BigDecimal.valueOf(intent.getAmount()).divide(BigDecimal.valueOf(100));
			double totalPrice = payment.getProject().getTotalPriceWithTaxes().doubleValue();

			// 3. Confirmar según tipo de pago
			if (payment.getTransactionType() == TransactionType.RESERVATION_INIT) {
				paymentService.completeReservationInit(request.getProjectId(), amount, totalPrice);
			} else if (payment.getTransactionType() == TransactionType.PAYMENT_INIT) {
				paymentService.completeSecondPaymentInit(request.getProjectId(), amount, totalPrice);
			} else {
				return ResponseEntity.badRequest().body("Tipo de transacción no válida para confirmación");
			}

			return ResponseEntity.ok().build();

		} catch (BusinessException ex) {
			return ResponseEntity.badRequest().body(ex.getMessage());
		} catch (Exception ex) {
			log.error("Error al confirmar pago", ex); // ✅ MEJORADO
			return ResponseEntity.status(500).body("Error al confirmar pago: " + ex.getMessage());
		}
	}

	@PostMapping("/reservation")
	public ResponseEntity<?> createReservation(@RequestBody ReservationRequestDTO request) {
		try {
			ProjectPayments payment = paymentService.createReservationInit(request.getProjectId());
			Map<String, Object> response = mapPayment(payment);
			return ResponseEntity.ok(response);

		} catch (Exception e) {
			log.error("Error al crear la reserva", e); // ✅ MEJORADO
			return ResponseEntity.status(500).body("Error al crear la reserva: " + e.getMessage());
		}
	}

	@PostMapping("/setup")
	public ResponseEntity<?> savePayments(@RequestBody PaymentSetupRequest request) {
		try {
			List<ProjectPayments> payments = paymentService.saveProyectsPayment(request.getProjectId(),
					request.getStartDate(), request.getDaysBetweenPayment(), request.getNumberOfPayments());

			List<Map<String, Object>> response = payments.stream().map(this::mapPayment).collect(Collectors.toList());
			return ResponseEntity.ok(response);

		} catch (Exception e) {
			log.error("Error al guardar pagos", e); // ✅ MEJORADO
			return ResponseEntity.status(500).body("Error al guardar pagos: " + e.getMessage());
		}
	}

	@PutMapping("/{id}")
	public ResponseEntity<?> updatePayment(@PathVariable Long id, @RequestBody UpdatePaymentDTO dto) {
		try {
			if (!id.equals(dto.getId())) {
				return ResponseEntity.badRequest().body("El ID del path y del cuerpo no coinciden");
			}

			ProjectPayments updated = paymentService.updatePayment(dto);
			return ResponseEntity.ok().build();

		} catch (Exception e) {
			log.error("Error actualizando pago", e); // ✅ MEJORADO
			return ResponseEntity.status(500).body("Error actualizando pago: " + e.getMessage());
		}
	}

	@GetMapping("/project/{projectId}")
	public ResponseEntity<?> getPaymentsByProjectId(@PathVariable Long projectId) {
		try {
			List<ProjectPayments> payments = paymentService.getPaymentsByProjectId(projectId);
			List<Map<String, Object>> response = payments.stream().map(this::mapPayment).collect(Collectors.toList());
			return ResponseEntity.ok(response);
		} catch (Exception e) {
			log.error("Error al obtener pagos", e); // ✅ MEJORADO
			return ResponseEntity.status(500).body("Error al obtener pagos: " + e.getMessage());
		}
	}

	@PostMapping("/update")
	public ResponseEntity<?> updateManualPayments(@RequestBody List<ManualPaymentDTO> pagos) {
		try {
			if (pagos.isEmpty()) {
				return ResponseEntity.badRequest().body("No se proporcionaron pagos.");
			}

			ProjectPayments sample = paymentService.getPaymentsByProjectId(pagos.get(0).getId()).stream()
					.filter(p -> p.getId().equals(pagos.get(0).getId())).findFirst()
					.orElseThrow(() -> new EntityNotFoundException("Pago no encontrado"));

			double total = sample.getProject().getTotalPriceWithTaxes().doubleValue();

			List<ProjectPayments> actualizados = pagos.stream().map(dto -> {
				ProjectPayments p = projectPaymentsRepository.findById(dto.getId())
						.orElseThrow(() -> new EntityNotFoundException("Pago no encontrado: " + dto.getId()));

				p.setAmount(dto.getAmount());
				p.setPercentage(dto.getPercentage());
				if (dto.getPayDateProposal() != null) {
					p.setPayDateProposal(LocalDateTime.parse(dto.getPayDateProposal()));
				}
				return p;
			}).collect(Collectors.toList());

			List<ProjectPayments> guardados = paymentService.updateProyectsPayment(actualizados, total);
			List<Map<String, Object>> response = guardados.stream().map(this::mapPayment).collect(Collectors.toList());

			return ResponseEntity.ok(response);

		} catch (BusinessException e) {
			return ResponseEntity.badRequest().body(e.getMessage());
		} catch (Exception e) {
			log.error("Error al actualizar pagos", e); // ✅ MEJORADO
			return ResponseEntity.status(500).body("Error al actualizar pagos: " + e.getMessage());
		}
	}

	// ✅ MÉTODO MEJORADO CON TODOS LOS CAMPOS
	private Map<String, Object> mapPayment(ProjectPayments p) {
		Map<String, Object> map = new HashMap<>();
		map.put("id", p.getId());
		map.put("amount", p.getAmount());
		map.put("percentage", p.getPercentage());
		map.put("status", p.getStatus().toString());
		map.put("transactionType", p.getTransactionType()); // ✅ AGREGADO
		map.put("transactionReference", p.getTransactionReference()); // ✅ AGREGADO

		DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");
		map.put("pay_date_proposal", p.getPayDateProposal() != null ? p.getPayDateProposal().format(formatter) : null);

		return map;
	}
}