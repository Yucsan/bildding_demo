package com.marketplace.entity;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import net.minidev.json.annotate.JsonIgnore;

@Entity
@Table(name = "services", indexes = { @Index(name = "idx_services_parent", columnList = "parent_service_id") })
@Getter
@Setter
@NoArgsConstructor
public class ServiceM {

	@Id
	private Long id;

	@Column(nullable = false, length = 255)
	private String name;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "icon")
	private String icon;
	@ManyToOne
	@JoinColumn(name = "parent_service_id")
	private ServiceM parentService;

	@OneToMany(mappedBy = "parentService", cascade = {}, orphanRemoval = false)
	@JsonIgnore
	private Set<ServiceM> subServices;

	@Column(name = "measurement_unit")
	private String measurement_unit;

	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

	// he agregado esto
	// Si ServiceM debe conocer sus precios y BidderServiceM, se puede agregar la
	// relación:
	@OneToMany(mappedBy = "service", cascade = CascadeType.ALL, orphanRemoval = true)
	private Set<BidderServiceM> bidderServices;

	public ServiceM(String name, String description, LocalDateTime createdAt) {
		super();
		this.name = name;
		this.description = description;
		this.parentService = null;
		this.createdAt = LocalDateTime.now();
		this.bidderServices = new HashSet<>();
		this.subServices = new HashSet<>();
	}

}