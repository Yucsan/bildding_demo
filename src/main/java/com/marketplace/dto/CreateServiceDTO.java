package com.marketplace.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateServiceDTO {
	private String name;

	private String description;

	private String icon;

	private Long parentServiceId;

	public CreateServiceDTO(String name, String description, Long parentServiceId) {
		super();
		this.name = name;
		this.description = description;
		this.parentServiceId = parentServiceId;
	}

	public CreateServiceDTO() {
	}

}
