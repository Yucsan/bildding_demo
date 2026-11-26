package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectClientGroupDTO {
	private Long clientId;
	private Long bidderId;
	private Long projectId;
	private String description;
	private String status;

	// Getters y setters
}
