package com.marketplace.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectServicesOptionsDTO {
	private Long id;
	private Long projectId;
	private Long optionId;
	private BigDecimal measurement;

	// Extra para frontend
	private String optionText;
	private Long serviceId;
}
