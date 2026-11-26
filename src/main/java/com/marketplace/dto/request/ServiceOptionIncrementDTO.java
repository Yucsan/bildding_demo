package com.marketplace.dto.request;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceOptionIncrementDTO {
	private Integer optionId;
	private String text;
	private BigDecimal price;
}
