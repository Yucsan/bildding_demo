package com.marketplace.mapper;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.springframework.beans.factory.annotation.Autowired;

import com.marketplace.dto.BidderServiceDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.service.ReviewService;

@Mapper(componentModel = "spring")
public abstract class BidderServiceMapper {

	@Autowired
	protected ReviewService reviewService;

	@Mapping(source = "id", target = "bidderServiceId")
	@Mapping(source = "bidder.id", target = "bidderId")
	@Mapping(source = "bidder.name", target = "bidderName")
	@Mapping(source = "service.id", target = "serviceId")
	@Mapping(source = "service.name", target = "name")
	@Mapping(source = "service.parentService.name", target = "parentName")
	@Mapping(source = "service.measurement_unit", target = "priceUnit")
	public abstract BidderServiceDTO toDTO(BidderServiceM entity);

	public abstract BidderServiceM toEntity(BidderServiceDTO dto);

	// Después de mapear pasamos a este método que se encarga de obtener la media de
	// valoraciones del reviewService
	// y lo inserta mediante un set al dto que hemos mapeado
	@AfterMapping
	protected void enrichWithBidderRating(BidderServiceM entity, @MappingTarget BidderServiceDTO dto) {
		if (entity.getBidder() != null && entity.getBidder().getId() != null) {
			Double rating = reviewService.getBidderRating(entity.getBidder().getId());
			dto.setBidderRating(rating);
		}
	}
}
