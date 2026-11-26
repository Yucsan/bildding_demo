package com.marketplace.dto;

import java.time.LocalDateTime;

import com.marketplace.entity.enums.UserRole;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter

@NoArgsConstructor
public class UserDTO {

	private Long id;
	private String username;
	private String name;
	private String surname;

	private String nif;
	private String tipoPersona;
	private String companyName;
	private String location;

	private String email;
	private String password;

	private String description;

	private UserRole role;
	private boolean verified;

	private String phoneNumber;
	private String address;
	private String postalCode;
	private String city;
	private String country;

	private LocalDateTime createdAt;
}