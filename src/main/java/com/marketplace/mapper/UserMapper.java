package com.marketplace.mapper;

import org.mapstruct.Mapper;

import com.marketplace.dto.BidderDTO;
import com.marketplace.dto.UserDTO;
import com.marketplace.entity.User;

// UserMapper.java
@Mapper(componentModel = "spring")
public interface UserMapper {
	UserDTO toDTO(User user);

	User toEntity(UserDTO userDTO);

	BidderDTO toBidderDTO(User user);

	User toBidderEntity(BidderDTO dto);

}