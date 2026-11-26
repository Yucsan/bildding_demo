package com.marketplace.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "user_verification_documents", indexes = @Index(name = "idx_user_verification_documents_user", columnList = "user_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserVerificationDocument {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(name = "document_type", nullable = false)
	private String documentType; // ID, LICENSE, CERTIFICATE, etc.

	@Column(name = "document_url", nullable = false, columnDefinition = "TEXT")
	private String documentUrl;

	@Column(name = "verification_status", nullable = false)
	private String verificationStatus = "PENDING"; // PENDING, APPROVED, REJECTED

	@Column(name = "admin_notes", columnDefinition = "TEXT")
	private String adminNotes;

	@Column(name = "uploaded_at", updatable = false)
	private LocalDateTime uploadedAt = LocalDateTime.now();

	@Column(name = "verified_at")
	private LocalDateTime verifiedAt;

}
