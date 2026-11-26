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
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "oauth_providers", uniqueConstraints = @UniqueConstraint(columnNames = { "provider",
		"provider_user_id" }), indexes = { @Index(name = "idx_oauth_providers_user", columnList = "user_id"),
				@Index(name = "idx_oauth_providers_provider", columnList = "provider, provider_user_id") })
@Getter
@Setter
@NoArgsConstructor
public class OAuthProvider {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(nullable = false)
	private String provider; // GOOGLE, FACEBOOK, etc.

	@Column(name = "provider_user_id", nullable = false)
	private String providerUserId;

	@Column
	private String email;

	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

}
