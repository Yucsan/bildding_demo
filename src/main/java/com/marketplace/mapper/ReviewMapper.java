package com.marketplace.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.ReviewDTO;
import com.marketplace.entity.Review;

//ReviewMapper.java
@Mapper(componentModel = "spring")
public interface ReviewMapper {
	@Mapping(source = "client.id", target = "clientId")
	@Mapping(source = "bidder.id", target = "bidderId")
	@Mapping(source = "project.id", target = "projectId")
	ReviewDTO toDTO(Review review);

	@Mapping(source = "clientId", target = "client.id")
	@Mapping(source = "bidderId", target = "bidder.id")
	@Mapping(source = "projectId", target = "project.id")
	Review toEntity(ReviewDTO reviewDTO);
}
