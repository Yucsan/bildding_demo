package com.marketplace.mapper;

import org.mapstruct.InheritInverseConfiguration;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.CreateServiceDTO;
import com.marketplace.dto.ServiceDTO;
import com.marketplace.entity.ServiceM;

//ServiceMapper.java
@Mapper(componentModel = "spring", uses = { BidderServiceMapper.class, ServiceMapper.class }) // sirve para que mapper
// sepa como convertir a
// bidderserviceDTO y a
// ServiceDTO
public interface ServiceMapper {
	@Mapping(source = "parentService.id", target = "parentServiceId")
	@Mapping(source = "subServices", target = "subServices") // mapea recursivamente
	@Mapping(source = "bidderServices", target = "bidderServices")
	ServiceDTO toDTO(ServiceM service);

	/*
	 * @Mapping(source = "parentService.id", target = "parentServiceId")
	 * 
	 * @Mapping(target = "subServices", ignore = true)
	 * 
	 * @Mapping(target = "bidderServices", ignore = true) ServiceDTO
	 * toSummaryDTO(ServiceM service);
	 * 
	 * @Mapping(source = "parentService.id", target = "parentServiceId")
	 * 
	 * @Mapping(source = "subServices", target = "subServices", ignore = true)
	 * 
	 * @Mapping(source = "bidderServices",target = "bidderServices") // si no querés
	 * los bidderServices ServiceDTO toFullDTO(ServiceM service);
	 */

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "parentService", ignore = true)
	@Mapping(target = "subServices", ignore = true)
	@Mapping(target = "bidderServices", ignore = true)
	@Mapping(target = "createdAt", expression = "java(java.time.LocalDateTime.now())")
	ServiceM fromCreateDTO(CreateServiceDTO dto);

	@InheritInverseConfiguration
	ServiceM toEntity(ServiceDTO dto);

}
