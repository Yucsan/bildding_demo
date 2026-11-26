package com.marketplace.dto.request;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class ManualPaymentDTO {
	private Long id; // ID del ProjectPayment
	private BigDecimal amount; // Nuevo importe manual
	private BigDecimal percentage; // Nuevo porcentaje
	private String payDateProposal; // Fecha de pago propuesta en formato ISO (yyyy-MM-dd'T'HH:mm:ss)
}
