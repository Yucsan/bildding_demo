package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClientSummaryDTO {
	private Long id;
	private String name;
	private String surname;
	private String email;
	private String phoneNumber;
	private String address;
	private String postalCode;
	private String city;
	private String country;
}
