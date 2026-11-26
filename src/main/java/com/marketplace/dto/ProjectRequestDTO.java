package com.marketplace.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectRequestDTO {
	private Long clientId;
	private Long selectedBidderId;
	private String title;
	private String address;
	private String postalCode;
	private String location;
	private String city;
	private String country;
	private String description;
	private LocalDate startDate;
	private BigDecimal taxClient;
	private List<ProjectServiceInputDTO> services;
}
