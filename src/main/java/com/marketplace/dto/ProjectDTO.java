package com.marketplace.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.marketplace.entity.enums.ProjectStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectDTO {

	private Long id;
	private Long clientId;
	private String clientName;
	private Long selectedBidderId;
	private String selectedBidderName;
	private String selectedBidderSurname;
	private String companyName;
	private List<ProjectServiceDTO> services;
	private String title;
	private String address;
	private String postalCode;
	private String location;
	private String city;
	private String country;
	private String description;
	private String imageUrl;
	private LocalDateTime createdAt;
	private LocalDateTime lastDateStatusChange;
	private LocalDate startDate;
	private LocalDateTime bidderStartDate;
	private Integer availability;
	private Integer workDuration;
	private BigDecimal totalPrice;
	private BigDecimal totalPriceWithTaxes;
	private BigDecimal incrementPrice;
	private String incrementText;
	private ProjectStatus status;
	private List<BidderWithServicesDTO> availableBidders;
	private BigDecimal taxClient;

}
