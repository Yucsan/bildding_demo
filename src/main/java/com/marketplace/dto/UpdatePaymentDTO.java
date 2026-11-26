package com.marketplace.dto;

import java.time.LocalDateTime;

import com.marketplace.entity.enums.PaymentStatus;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdatePaymentDTO {
	private Long id;
	private PaymentStatus status;
	private LocalDateTime payDateProposal;
}