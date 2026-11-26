package com.marketplace.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BidderQuoteDTO {
	private Long bidderId;
	private String bidderName;
	private BigDecimal totalPrice;
	private BigDecimal incrementPrice;
	private String incrementText;
	private LocalDate startDate;
	private List<ServiceQuoteDTO> serviceBreakdown;
	private List<ServiceSummaryDTO> services;

	// Constructor adicional requerido por quoteService
	public BidderQuoteDTO(Long bidderId, String bidderName, BigDecimal totalPrice,
			List<ServiceQuoteDTO> serviceBreakdown, List<ServiceSummaryDTO> services) {
		this.bidderId = bidderId;
		this.bidderName = bidderName;
		this.totalPrice = totalPrice;
		this.serviceBreakdown = serviceBreakdown;
		this.services = services;
	}
}
