package com.marketplace.mapper;

import org.mapstruct.Mapper;

import com.marketplace.dto.UserWorkplaceDTO;
import com.marketplace.entity.UserWorkplace;

@Mapper(componentModel = "spring")
public interface UserWorkplaceMapper {

	UserWorkplaceDTO toDTO(UserWorkplace uw);

	UserWorkplace toEntity(UserWorkplaceDTO uwDTO);
}
