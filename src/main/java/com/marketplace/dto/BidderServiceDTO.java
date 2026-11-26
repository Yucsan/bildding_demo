package com.marketplace.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BidderServiceDTO {
	private Long bidderServiceId;
	private Long bidderId;
	private String bidderName;
	private Double bidderRating;
	private Long serviceId;
	private BigDecimal price;
	private String priceUnit;
	private String name;
	private String parentName;
}
