package com.marketplace.mapper;

import org.mapstruct.Mapper;

import com.marketplace.dto.ProjectSpecsOptionDTO;
import com.marketplace.entity.ProjectSpecsOption;

@Mapper(componentModel = "spring")
public interface ProjectSpecsOptionMapper {
	ProjectSpecsOptionDTO toDto(ProjectSpecsOption entity);

	ProjectSpecsOption toEntity(ProjectSpecsOptionDTO dto);
}
