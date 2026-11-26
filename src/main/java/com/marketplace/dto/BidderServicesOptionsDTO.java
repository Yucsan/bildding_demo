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
public class BidderServicesOptionsDTO {
	private Long id;
	private Integer optionId;
	private Long bidderServiceId;
	private BigDecimal price;

	private String textoIncremento;
}
