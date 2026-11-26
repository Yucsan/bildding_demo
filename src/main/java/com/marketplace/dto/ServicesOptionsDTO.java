package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ServicesOptionsDTO {
	private Integer id;
	private String text;
	private Long serviceId;
	private Integer groupNumber;
	private String fieldType;
	private Integer order;
	private String title;
	private boolean increment;
	private String textoIncremento;
}
