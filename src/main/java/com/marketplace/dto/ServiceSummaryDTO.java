package com.marketplace.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ServiceSummaryDTO {
	private Long id;
	private String name;
	private String description;
	private String icon;
	private Boolean selected;
	private String measurement_unit;
	@JsonInclude(JsonInclude.Include.NON_EMPTY)
	private List<ServiceSummaryDTO> subServices;

	public ServiceSummaryDTO(Long id, String name) {
		this.id = id;
		this.name = name;
		this.selected = false;
		this.subServices = null;
	}

	public ServiceSummaryDTO() {
		this.selected = false;
	}
}
