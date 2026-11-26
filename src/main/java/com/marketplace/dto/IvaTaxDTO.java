package com.marketplace.dto;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
@Getter
@Setter
public class IvaTaxDTO {
	private Double taxes;
	private String info;
	private String link;
}
