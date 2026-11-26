package com.marketplace.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserWorkplaceDTO {
	private Long id;
	private Long userId;
	private String city;
	private String country;
	private String description;
	private LocalDateTime createdAt;
}
