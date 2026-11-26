package com.marketplace.dto;

import java.util.List;

import lombok.Data;

@Data
public class RecaptchaResponseDTO {
	private boolean success;
	private String challenge_ts;
	private String hostname;
	private List<String> errorCodes;
}
