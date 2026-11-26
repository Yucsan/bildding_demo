package com.marketplace.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "review_platform")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewPlatform {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_review")
	private Long idReview;

	@Column(nullable = false)
	private String message;

	@Column(name = "score", nullable = false)
	private Integer score;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	@JsonIgnoreProperties({ "password", "email", "reviews", "images", "subscriptions", "workplaces", "createdAt",
			"deletedAt" })
	private User user;

	@Column(name = "created_at", updatable = false)
	private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();
}
