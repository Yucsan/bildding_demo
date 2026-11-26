package com.marketplace.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.ProjectServicesOptionsDTO;
import com.marketplace.entity.ProjectServicesOptions;

@Mapper(componentModel = "spring")
public interface ProjectServicesOptionsMapper {

	@Mapping(source = "project.id", target = "projectId")
	ProjectServicesOptionsDTO toDto(ProjectServicesOptions entity);

	@Mapping(source = "projectId", target = "project.id")
	ProjectServicesOptions toEntity(ProjectServicesOptionsDTO dto);
}
