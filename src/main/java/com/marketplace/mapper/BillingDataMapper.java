package com.marketplace.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import com.marketplace.dto.BillingDataDTO;
import com.marketplace.entity.BillingData;

@Mapper(componentModel = "spring")
public interface BillingDataMapper {

	BillingDataMapper INSTANCE = Mappers.getMapper(BillingDataMapper.class);

	BillingDataDTO toDTO(BillingData entity);

	BillingData toEntity(BillingDataDTO dto);
}