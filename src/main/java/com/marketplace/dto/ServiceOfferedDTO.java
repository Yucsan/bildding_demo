package com.marketplace.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceOfferedDTO {
	private Long serviceId;
	private String serviceName;
	private BigDecimal price;
}
