package com.marketplace.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.BidderServicesOptionsDTO;
import com.marketplace.entity.BidderServicesOptions;

@Mapper(componentModel = "spring")
public interface BidderServicesOptionsMapper {

	@Mapping(source = "option.id", target = "optionId")
	@Mapping(source = "bidderService.id", target = "bidderServiceId")
	@Mapping(target = "textoIncremento", source = "option.textoIncremento")
	BidderServicesOptionsDTO toDto(BidderServicesOptions entity);

	@Mapping(source = "optionId", target = "option.id")
	@Mapping(source = "bidderServiceId", target = "bidderService.id")
	BidderServicesOptions toEntity(BidderServicesOptionsDTO dto);

}
