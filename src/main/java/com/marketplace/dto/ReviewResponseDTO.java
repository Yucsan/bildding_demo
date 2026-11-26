package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ReviewResponseDTO {
	private Long idReview;
	private String username;
	private String name;
	private String message;
	private int score;
}
