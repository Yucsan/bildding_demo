package com.marketplace.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.marketplace.entity.enums.PaymentStatus;
import com.marketplace.entity.enums.TransactionType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "project_payments", indexes = {
		@Index(name = "project_payments_project_id_fkey", columnList = "project_id") })
@Getter
@Setter
@NoArgsConstructor
public class ProjectPayments {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "project_id", nullable = false)
	private Project project;

	@Column(nullable = false)
	private BigDecimal amount;

	@Column(nullable = false, precision = 5, scale = 2)
	private BigDecimal percentage;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private PaymentStatus status; // PENDING, COMPLETED, FAILED

	@Enumerated(EnumType.STRING)
	@Column(name = "transaction_type", nullable = false)
	private TransactionType transactionType; // RESERVATION_INIT si es el primer pago, PAYMENT_INIT si es el primer pago
												// hasta el 30% y PAYMENT

	@Column(name = "transaction_reference")
	private String transactionReference;

	@ManyToOne
	@JoinColumn(name = "payer_id")
	private User payer;

	@ManyToOne
	@JoinColumn(name = "payee_id")
	private User payee;

	@Column(name = "pay_date")
	private LocalDateTime payDate;

	@Column(name = "pay_date_proposal")
	private LocalDateTime payDateProposal;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@PrePersist
	public void onCreate() {
		createdAt = LocalDateTime.now();
		updatedAt = createdAt;
	}

	@PreUpdate
	public void onUpdate() {
		updatedAt = LocalDateTime.now();
	}

	public ProjectPayments(Project project, BigDecimal amount, BigDecimal percentage, LocalDateTime payDateProposal,
			PaymentStatus status, TransactionType transactionType, String transactionReference, User payer,
			User payee) {
		super();
		this.project = project;
		this.amount = amount;
		this.percentage = percentage;
		this.payDateProposal = payDateProposal;
		this.status = status;
		this.transactionType = transactionType;
		this.transactionReference = transactionReference;
		this.payer = payer;
		this.payee = payee;
	}
}