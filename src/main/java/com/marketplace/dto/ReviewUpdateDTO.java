package com.marketplace.dto;

import lombok.Data;

@Data
public class ReviewUpdateDTO {
	private Long idReview;
	private String message;
	private Integer score;
}
