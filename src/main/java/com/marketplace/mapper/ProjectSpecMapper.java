package com.marketplace.mapper;

import org.mapstruct.Mapper;

import com.marketplace.dto.ProjectSpecDTO;
import com.marketplace.entity.ProjectSpec;

@Mapper(componentModel = "spring", uses = ProjectSpecsOptionMapper.class)
public interface ProjectSpecMapper {
	ProjectSpecDTO toDto(ProjectSpec entity);

	ProjectSpec toEntity(ProjectSpecDTO dto);
}