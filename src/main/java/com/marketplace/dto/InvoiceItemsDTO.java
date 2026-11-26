package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class InvoiceItemsDTO {
	private String name;
	private String quantity;
	private String unit;
	private String priceUnit;
	private String amount;
}
