package com.marketplace.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectServiceOptionInputDTO {
	private Integer optionId;
	private BigDecimal measurement; // En caso quieras registrar la misma medida, o puedes dejarlo fijo en 1
}
