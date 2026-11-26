package com.marketplace.dto;

import java.math.BigDecimal;
import java.util.List;

import com.marketplace.dto.request.RespuestaDTO;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProjectServiceDTO {

	private Long id;

	private Long serviceId;
	private String serviceName;

	private String description;

	private BigDecimal measurement;

	private List<ProjectServiceOptionInputDTO> options;

	private List<RespuestaDTO> respuestas;
}