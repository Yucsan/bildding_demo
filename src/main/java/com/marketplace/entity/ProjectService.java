package com.marketplace.entity;

import java.math.BigDecimal;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "project_services", uniqueConstraints = @UniqueConstraint(columnNames = { "project_id",
		"service_id" }), indexes = { @Index(name = "idx_project_services_project", columnList = "project_id"),
				@Index(name = "idx_project_services_service", columnList = "service_id") })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectService {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "project_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Project project;

	@ManyToOne
	@JoinColumn(name = "service_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private ServiceM service;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(precision = 10, scale = 2)
	private BigDecimal measurement;

}