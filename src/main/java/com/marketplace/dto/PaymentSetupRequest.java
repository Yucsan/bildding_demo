package com.marketplace.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class PaymentSetupRequest {
	private Long projectId;
	private double totalPriceWithTaxes;
	private LocalDateTime startDate;
	private int daysBetweenPayment;
	private int numberOfPayments;
}
