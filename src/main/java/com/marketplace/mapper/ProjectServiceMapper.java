package com.marketplace.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.ProjectServiceDTO;
import com.marketplace.entity.ProjectService;

@Mapper(componentModel = "spring")
public interface ProjectServiceMapper {

	@Mapping(source = "service.id", target = "serviceId")
	ProjectServiceDTO toDTO(ProjectService entity);

	@Mapping(source = "serviceId", target = "service.id")
	ProjectService toEntity(ProjectServiceDTO dto);
}
