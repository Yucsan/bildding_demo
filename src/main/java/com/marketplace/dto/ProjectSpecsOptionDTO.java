package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectSpecsOptionDTO {
	private Long idOption;
	private String text;
	private Integer displayOrder;
	private Integer optionGroup;
	private String groupLabel;
}
