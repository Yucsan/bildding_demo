package com.marketplace.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import net.minidev.json.annotate.JsonIgnore;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ServiceDTO {

	private Long id;

	private String name;

	private String description;

	private Long parentServiceId;

	private String icon;

	private List<ServiceDTO> subServices;

	@JsonIgnore
	private List<BidderServiceDTO> bidderServices;

}
