package com.marketplace.mapper;

import org.mapstruct.Mapper;

import com.marketplace.dto.ServicesOptionsDTO;
import com.marketplace.entity.ServicesOptions;

@Mapper(componentModel = "spring")
public interface ServicesOptionsMapper {

	ServicesOptionsDTO toDTO(ServicesOptions entity);

	ServicesOptions toEntity(ServicesOptionsDTO dto);
}
