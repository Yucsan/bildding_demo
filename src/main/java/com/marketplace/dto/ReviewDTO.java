package com.marketplace.dto;

import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;

/**
 * Data Transfer Object for Review entity. Represents a review left by a client
 * for a bidder after project completion.
 */
@Getter
@Setter
public class ReviewDTO {

	private Long clientId;

	private Long bidderId;

	private Long projectId;

	private int rating;

	private String comment;

	private LocalDateTime createdAt;

	// Constructor with required fields
	public ReviewDTO(Long clientId, Long bidderId, Long projectId, int rating, String comment) {
		this.clientId = clientId;
		this.bidderId = bidderId;
		this.projectId = projectId;
		this.rating = rating;
		this.comment = comment;
		this.createdAt = LocalDateTime.now();
	}

	// Default constructor
	public ReviewDTO() {
	}
}
