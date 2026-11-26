package com.marketplace.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateBidderServiceDTO {
	private Long serviceId;
	private BigDecimal price;

}
