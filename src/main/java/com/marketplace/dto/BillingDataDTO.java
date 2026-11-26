package com.marketplace.dto;

import lombok.Data;

@Data
public class BillingDataDTO {
	private Long idBidder;
	private String bankDetails;
	private String swiftBic;
	private String country;
	private String owner;
}
