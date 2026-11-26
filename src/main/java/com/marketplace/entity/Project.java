package com.marketplace.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.marketplace.entity.enums.ProjectStatus;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "projects", indexes = { @Index(name = "idx_projects_client", columnList = "client_id"),
		@Index(name = "idx_projects_bidder", columnList = "selected_bidder_id"),
		@Index(name = "idx_projects_status", columnList = "status") })
@Getter
@Setter
@NoArgsConstructor
public class Project {

	@Id
	@Column(name = "id")
	private Long id;

	@ManyToOne
	@JoinColumn(name = "client_id", nullable = false)
	private User client;

	@ManyToOne
	@JoinColumn(name = "client_other_id")
	private User clientOther;

	@ManyToOne
	@JoinColumn(name = "selected_bidder_id")
	private User selectedBidder;

	private String title;

	private String address;

	@Column(name = "postal_code")
	private String postalCode;

	private String location;

	private String city;

	private String country;

	@Column(name = "last_date_status_change")
	private LocalDateTime lastDateStatusChange;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(precision = 10, scale = 2)
	private BigDecimal totalPrice;

	private Integer availability; // In days
	private Integer workDuration; // In days

	@Column(name = "start_date")
	private LocalDate startDate;

	@Column(name = "bidder_start_date")
	private LocalDateTime bidderStartDate;

	@Column(name = "increment_price", precision = 10, scale = 2)
	private BigDecimal incrementPrice;

	@Column(name = "increment_text", columnDefinition = "TEXT")
	private String incrementText;

	@Column(name = "total_price_with_taxes", precision = 13, scale = 2)
	private BigDecimal totalPriceWithTaxes;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ProjectStatus status = ProjectStatus.DRAFT;

	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

	// AGREGAMOS ESTO PARA PROJECT
	@OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<ProjectService> services;

	@OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<ProjectImage> images = new ArrayList<>();

	@Column(name = "tax_client", precision = 4, scale = 2)
	private BigDecimal taxClient;

}