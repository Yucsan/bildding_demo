package com.marketplace.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "invoices", indexes = { @Index(name = "idx_invoices_project", columnList = "project_id") })
@Getter
@Setter
@NoArgsConstructor
public class Invoice {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "project_id", nullable = false)
	private Project project;

	@Column(name = "invoice_number", nullable = false, unique = true)
	private String invoiceNumber;

	@ManyToOne
	@JoinColumn(name = "client_id", nullable = false)
	private User client;

	@ManyToOne
	@JoinColumn(name = "bidder_id", nullable = false)
	private User bidder;

	@Column(nullable = false)
	private BigDecimal amount;

	@Column(name = "tax_amount", nullable = false)
	private BigDecimal taxAmount;

	@Column(name = "total_amount", nullable = false)
	private BigDecimal totalAmount;

	@Column(nullable = false)
	private String status = "PENDING"; // PENDING, PAID, CANCELLED

	@Column(name = "issue_date", nullable = false)
	private LocalDate issueDate;

	@Column(name = "due_date", nullable = false)
	private LocalDate dueDate;

	@Column(name = "created_at", updatable = false)
	private LocalDate createdAt = LocalDate.now();

}
