package com.marketplace.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateBidderServiceDTO {
	private Long bidderServiceId;
	private BigDecimal price;

}
