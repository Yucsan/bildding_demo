package com.marketplace.mapper;

import java.util.List;
import java.util.stream.Collectors;

import com.marketplace.dto.ProjectServiceDTO;
import com.marketplace.dto.request.RespuestaDTO;
import com.marketplace.entity.ProjectService;
import com.marketplace.entity.ProjectServicesOptions;
import com.marketplace.repository.ProjectServicesOptionsRepository;

public class ProjectServiceMapperDecorator implements ProjectServiceMapper {

	private final ProjectServiceMapper delegate;
	private final ProjectServicesOptionsRepository optionsRepository;

	public ProjectServiceMapperDecorator(ProjectServiceMapper delegate,
			ProjectServicesOptionsRepository optionsRepository) {
		this.delegate = delegate;
		this.optionsRepository = optionsRepository;
	}

	@Override
	public ProjectServiceDTO toDTO(ProjectService entity) {
		ProjectServiceDTO dto = delegate.toDTO(entity);

		List<ProjectServicesOptions> opciones = optionsRepository.findByProjectId(entity.getProject().getId());

		List<RespuestaDTO> respuestas = opciones.stream()
				.filter(o -> o.getService() != null && o.getService().getId().equals(entity.getService().getId())) // <--
																													// FIX
																													// aquí
				.map(opt -> new RespuestaDTO(null, opt.getOptionId())).collect(Collectors.toList());

		dto.setRespuestas(respuestas);
		return dto;
	}

	@Override
	public ProjectService toEntity(ProjectServiceDTO dto) {
		return delegate.toEntity(dto);
	}
}
