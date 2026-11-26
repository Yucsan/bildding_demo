package com.marketplace.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.marketplace.dto.UpdatePaymentDTO;
import com.marketplace.dto.request.PaymentResponseDTO;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectPayments;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.PaymentStatus;
import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.entity.enums.TransactionType;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.ProjectPaymentsRepository;
import com.marketplace.repository.ProjectRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class PaymentService {

	@Value("${project.payment.reservation-init-amount}")
	private double reservation_init_amount;

	@Value("${project.payment.reservation-second-percentage}")
	private double reservation_second_percentage;

	private final ProjectPaymentsRepository projectPaymentsRepository;

	private final ProjectRepository projectRepository;

	private final StripeService stripeService;

	public PaymentResponseDTO createPaymentIntent(Long paymentId) throws StripeException {
		// 1. Buscar el pago pendiente
		ProjectPayments payment = projectPaymentsRepository.findById(paymentId)
				.orElseThrow(() -> new EntityNotFoundException("Pago no encontrado: " + paymentId));

		Project project = payment.getProject();
		User bidder = payment.getPayee(); // Asegúrate de que este sea el proveedor (no el cliente)

		if (bidder == null || bidder.getStripeAccountId() == null || bidder.getStripeAccountId().isBlank()) {
			throw new BusinessException("El proveedor no tiene una cuenta Stripe asociada.");
		}

		String stripeAccountId = bidder.getStripeAccountId();

		// 2. Validar si la cuenta Stripe está lista para recibir pagos
		if (!stripeService.isAccountReadyForPayout(stripeAccountId)) {
			throw new BusinessException("La cuenta Stripe del proveedor no está habilitada para recibir pagos aún.");
		}

		// 3. Calcular monto en céntimos (Stripe usa la menor unidad)
		long amountInCents = payment.getAmount().multiply(BigDecimal.valueOf(100)).longValue();

		// 4. Construir el PaymentIntent
		PaymentIntentCreateParams.Builder paramsBuilder = PaymentIntentCreateParams.builder().setAmount(amountInCents)
				.setCurrency("eur").putMetadata("projectPaymentId", payment.getId().toString())
				.putMetadata("projectId", project.getId().toString()).setTransferData(
						PaymentIntentCreateParams.TransferData.builder().setDestination(stripeAccountId).build());

		// 5. Crear el intent en Stripe
		PaymentIntent intent = PaymentIntent.create(paramsBuilder.build());

		// 6. Devolver el clientSecret al frontend
		return new PaymentResponseDTO(intent.getClientSecret());
	}

	private long calculateAmount(Long projectId) {
		// ❗ IMPORTANTE: esto es temporal
		return 15000; // representa 150.00 € en centavos
	}

	public ProjectPayments createReservationInit(Long projectId) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Project not found: " + projectId));

		BigDecimal bdTotalPrice = project.getTotalPriceWithTaxes();
		double totalPriceWithTaxes = bdTotalPrice.doubleValue();

		double reservation_amount;
		String transactionReference = "0" + projectId;

		// Caso 1: el presupuesto es mayor que 100
		if (totalPriceWithTaxes > reservation_init_amount) {
			reservation_amount = reservation_init_amount;
		}
		// Caso 2: el presupuesto está entre 50 y 100
		else if (totalPriceWithTaxes > reservation_init_amount / 2) {
			reservation_amount = reservation_init_amount / 2;
		}
		// Caso 3: el presupuesto es 50 o menor → se paga todo
		else {
			reservation_amount = totalPriceWithTaxes;
		}

		BigDecimal bdReservationAmount = BigDecimal.valueOf(reservation_amount);

		BigDecimal percentage;
		if (bdReservationAmount.compareTo(bdTotalPrice) >= 0) {
			percentage = BigDecimal.ONE;
		} else {
			percentage = bdReservationAmount.divide(bdTotalPrice, 17, RoundingMode.DOWN);
		}

		ProjectPayments p = new ProjectPayments(project, bdReservationAmount, percentage, LocalDateTime.now(),
				PaymentStatus.PENDING, TransactionType.RESERVATION_INIT, transactionReference, project.getClient(),
				project.getSelectedBidder());

		return projectPaymentsRepository.save(p);
	}

	public ProjectPayments completeReservationInit(Long projectId, BigDecimal amount, double totalPriceWithTaxes) {
		ProjectPayments first_payment = projectPaymentsRepository
				.findByProjectIdAndTransactionTypeAndStatus(projectId, TransactionType.RESERVATION_INIT,
						PaymentStatus.PENDING)
				.orElseThrow(() -> new EntityNotFoundException(
						"Pending reservation payment not found for project: " + projectId));

		if (amount.doubleValue() < first_payment.getAmount().doubleValue()) {
			throw new BusinessException(
					"Not possible to pay less quantity. Min value: " + first_payment.getAmount().doubleValue());
		}

		first_payment.setAmount(amount);
		first_payment.setPercentage(BigDecimal.valueOf(amount.doubleValue() / totalPriceWithTaxes));
		first_payment.setStatus(PaymentStatus.COMPLETED);
		projectPaymentsRepository.save(first_payment);

		// ✅ Creamos el segundo pago (30% del total - reserva)
		createSecondPaymentInit(projectId, totalPriceWithTaxes);

		// ✅ Cambiamos estado del proyecto
		Project project = first_payment.getProject();
		project.setStatus(ProjectStatus.ORDERED);
		project.setLastDateStatusChange(LocalDateTime.now());
		projectRepository.save(project);

		return first_payment;
	}

	public ProjectPayments createSecondPaymentInit(Long projectId, double totalPriceWithTaxes) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Project not found: " + projectId));

		ProjectPayments first_payment = projectPaymentsRepository
				.findByProjectIdAndTransactionTypeAndStatus(projectId, TransactionType.RESERVATION_INIT,
						PaymentStatus.COMPLETED)
				.orElseThrow(() -> new EntityNotFoundException(
						"Pending reservation payment not found for project: " + projectId));

		double amount = (totalPriceWithTaxes * reservation_second_percentage) - first_payment.getAmount().doubleValue();
		String transactionReference = "1" + projectId;

		ProjectPayments p = new ProjectPayments(project, BigDecimal.valueOf(amount),
				BigDecimal.valueOf(amount / totalPriceWithTaxes), LocalDateTime.now(), PaymentStatus.PENDING,
				TransactionType.PAYMENT_INIT, transactionReference, project.getClient(), project.getSelectedBidder());

		return projectPaymentsRepository.save(p);
	}

	public ProjectPayments completeSecondPaymentInit(Long projectId, BigDecimal amount, double totalPriceWithTaxes) {
		ProjectPayments payment = projectPaymentsRepository
				.findByProjectIdAndTransactionTypeAndStatus(projectId, TransactionType.PAYMENT_INIT,
						PaymentStatus.PENDING)
				.orElseThrow(() -> new EntityNotFoundException(
						"Pending second payment not found for project: " + projectId));

		double porcentaje_pago = amount.doubleValue() / totalPriceWithTaxes;
		if (porcentaje_pago < payment.getPercentage().doubleValue()) {
			throw new BusinessException(
					"Not possible to pay less quantity. Min percentage of total value paid must be: "
							+ reservation_second_percentage);
		}

		payment.setAmount(amount);
		payment.setPercentage(BigDecimal.valueOf(porcentaje_pago));
		payment.setStatus(PaymentStatus.COMPLETED);
		projectPaymentsRepository.save(payment);

		// ✅ Cambio de estado del proyecto a IN_PROGRESS
		Project project = payment.getProject();
		project.setStatus(ProjectStatus.IN_PROGRESS);
		project.setLastDateStatusChange(LocalDateTime.now());
		projectRepository.save(project);

		return payment;
	}

	public List<ProjectPayments> saveProyectsPayment(Long projectId, LocalDateTime startDate, int daysBetweenPayment,
			int numberOfPayments) {

		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Project not found: " + projectId));

		BigDecimal bdTotalPrice = project.getTotalPriceWithTaxes();

		List<ProjectPayments> payments = readjust_percentage(projectId, bdTotalPrice.doubleValue());

		if (payments.isEmpty()) {
			throw new BusinessException("No existe una reserva.");
		}

		if (payments.size() > 1) {
			projectPaymentsRepository.deleteByTransactionTypeNotAndStatus(TransactionType.RESERVATION_INIT,
					PaymentStatus.PENDING);
			payments = projectPaymentsRepository.findByProjectId(projectId);
		}

		BigDecimal sumPercentage = payments.stream().map(ProjectPayments::getPercentage).reduce(BigDecimal.ZERO,
				BigDecimal::add);

		BigDecimal sumAmount = payments.stream().map(ProjectPayments::getAmount).reduce(BigDecimal.ZERO,
				BigDecimal::add);

		BigDecimal remainingPercentage = BigDecimal.ONE.subtract(sumPercentage);
		BigDecimal remainingAmount = bdTotalPrice.subtract(sumAmount);

		BigDecimal percentageIncrement = remainingPercentage.divide(BigDecimal.valueOf(numberOfPayments), 17,
				RoundingMode.DOWN);

		BigDecimal amountIncrement = remainingAmount.divide(BigDecimal.valueOf(numberOfPayments), 2, RoundingMode.DOWN);

		ProjectPayments reservationPayment = payments.get(0);

		for (int i = 1; i <= numberOfPayments; i++) {
			LocalDateTime paymentDate = startDate.plusDays(daysBetweenPayment * (i - 1));
			String transactionReference = (payments.size() + (i - 1)) + "" + reservationPayment.getProject().getId();

			ProjectPayments p = new ProjectPayments(reservationPayment.getProject(), amountIncrement,
					percentageIncrement, paymentDate, PaymentStatus.PENDING, TransactionType.PAYMENT,
					transactionReference, reservationPayment.getPayer(), reservationPayment.getPayee());

			projectPaymentsRepository.save(p);
		}

		return projectPaymentsRepository.findByProjectId(projectId);
	}

	private List<ProjectPayments> readjust_percentage(Long projectId, double totalPriceWithTaxes) {
		List<ProjectPayments> projects = projectPaymentsRepository.findByProjectId(projectId);
		for (ProjectPayments p : projects) {
			double percentage = p.getAmount().doubleValue() / totalPriceWithTaxes;
			if (percentage != p.getPercentage().doubleValue()) {
				p.setPercentage(BigDecimal.valueOf(percentage));
				projectPaymentsRepository.save(p);
			}
		}
		return projectPaymentsRepository.findByProjectId(projectId);
	}

	public ProjectPayments updatePayment(UpdatePaymentDTO dto) {
		ProjectPayments payment = projectPaymentsRepository.findById(dto.getId())
				.orElseThrow(() -> new EntityNotFoundException("Pago no encontrado con ID: " + dto.getId()));

		if (dto.getStatus() != null) {
			payment.setStatus(dto.getStatus());
		}
		if (dto.getPayDateProposal() != null) {
			payment.setPayDateProposal(dto.getPayDateProposal());
		}
		payment.setUpdatedAt(LocalDateTime.now());
		return projectPaymentsRepository.save(payment);
	}

	public List<ProjectPayments> updateProyectsPayment(List<ProjectPayments> projectsToBeUpdated,
			double totalPriceWithTaxes) {

		BigDecimal totalAmmount = BigDecimal.ZERO, totalPercentage = BigDecimal.ZERO;

		for (ProjectPayments p : projectsToBeUpdated) {
			totalAmmount = totalAmmount.add(p.getAmount());
			totalPercentage = totalPercentage.add(p.getPercentage());
		}
		if (totalAmmount.doubleValue() != totalPriceWithTaxes || totalPercentage.doubleValue() != 1) {
			throw new BusinessException("Error de actualización en porcentaje o cantidades. Por favor, revise");
		}
		return projectPaymentsRepository.saveAll(projectsToBeUpdated);
	}

	public List<ProjectPayments> getPaymentsByPayeeId(Long payeeId) {
		return projectPaymentsRepository.findByPayeeId(payeeId);
	}

	public List<ProjectPayments> getPaymentsByPayerId(Long payerId) {
		return projectPaymentsRepository.findByPayerId(payerId);
	}

	public List<ProjectPayments> getPaymentsByProjectId(Long projectId) {
		List<ProjectPayments> payments = projectPaymentsRepository.findByProjectId(projectId);
		payments.sort(Comparator.comparing(p -> !TransactionType.RESERVATION_INIT.equals(p.getTransactionType())));

		return payments;
	}

	public void deletePayment(Long id) {
		projectPaymentsRepository.deleteById(id);
	}

	public int completeById(Long id) {
		return projectPaymentsRepository.updateStatusToCompletedById(id);
	}

	public int completeByTransactionReference(String reference) {
		return projectPaymentsRepository.updateStatusToCompletedByTransactionReference(reference);
	}
}
