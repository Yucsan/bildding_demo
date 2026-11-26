package com.marketplace.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import net.minidev.json.annotate.JsonIgnore;

@Entity
@Table(name = "bidder_services", uniqueConstraints = @UniqueConstraint(columnNames = { "bidder_id",
		"service_id" }), indexes = { @Index(name = "idx_bidder_services_bidder", columnList = "bidder_id"),
				@Index(name = "idx_bidder_services_service", columnList = "service_id") })
@Getter
@Setter
@NoArgsConstructor
public class BidderServiceM {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "bidder_id", nullable = false)
	private User bidder; // Assuming there's a User entity

	@ManyToOne
	@JoinColumn(name = "service_id", nullable = false)
	@JsonIgnore
	private ServiceM service;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal price;

	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

	@OneToMany(mappedBy = "bidderService", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<BidderServicesOptions> options;

}