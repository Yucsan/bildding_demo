package com.marketplace.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class QuotePreviewResponse {
	private Long projectId;
	private List<BidderQuoteDTO> quotes;
}
