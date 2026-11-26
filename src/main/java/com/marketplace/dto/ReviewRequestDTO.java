package com.marketplace.dto;

import lombok.Data;

@Data
public class ReviewRequestDTO {
	private Long userId;
	private String message;
	private Integer score;
}