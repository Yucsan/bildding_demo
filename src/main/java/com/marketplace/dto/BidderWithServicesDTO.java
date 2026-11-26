package com.marketplace.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BidderWithServicesDTO {
	private Long bidderId;
	private String bidderName;
	private Double bidderRating; // o Integer si lo manejas así
	private List<ServiceOfferedDTO> services;
}
