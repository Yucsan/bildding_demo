package com.marketplace.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectServiceInputDTO {
	private Long serviceId;
	private String description;
	private BigDecimal measurement;
	private List<ProjectServiceOptionInputDTO> options;
}
