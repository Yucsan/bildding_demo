package com.marketplace.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentConfirmationDTO {
	private String paymentIntentId;
	private Long projectId;
	private String status;
}
