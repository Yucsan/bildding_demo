package com.marketplace.entity;

import java.time.LocalDateTime;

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
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "project_contracts", indexes = @Index(name = "idx_project_contracts_project", columnList = "project_id"))
@Getter
@Setter
@NoArgsConstructor
public class ProjectContract {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "project_id", nullable = false)
	@OnDelete(action = OnDeleteAction.CASCADE)
	private Project project;

	@Column(name = "contract_number", nullable = false, unique = true, length = 50)
	private String contractNumber;

	@Column(columnDefinition = "TEXT", nullable = false)
	private String terms;

	private Boolean clientSignature = false;
	private Boolean bidderSignature = false;

	@Column(name = "signed_at")
	private LocalDateTime signedAt;

	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

}
