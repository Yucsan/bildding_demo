package com.marketplace.dto;

import java.math.BigDecimal;
import java.util.List;

import com.marketplace.dto.request.ServiceOptionIncrementDTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceQuoteDTO {
	private Long serviceId;
	private String serviceName;
	private BigDecimal unitPrice;
	private BigDecimal measurement;
	private String measurement_unit;
	private BigDecimal subtotal;
	private List<ServiceOptionIncrementDTO> increments;
}
