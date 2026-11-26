package com.marketplace.mapper;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.ServiceSummaryDTO;
import com.marketplace.entity.ServiceM;

@Mapper(componentModel = "spring")
public interface ServiceSummaryMapper {

	@Mapping(target = "subServices", ignore = true)
	@Mapping(target = "selected", constant = "false")
	ServiceSummaryDTO toFlatDTO(ServiceM service);

	default ServiceSummaryDTO toDTOWithSubservices(ServiceM service) {
		ServiceSummaryDTO dto = toFlatDTO(service);

		if (service.getParentService() == null && service.getSubServices() != null) {
			List<ServiceSummaryDTO> subDTOs = service.getSubServices().stream().map(this::toFlatDTO)
					.collect(Collectors.toList());
			dto.setSubServices(subDTOs);
		}

		return dto;
	}

	/*
	 * MÉTODO QUE ORDENA POR ORDEN ALFABETICO LA CATEGORIA PADRE Y ORDENA LOS HIJOS
	 * TAL CUAL ESTAN EN LA BD
	 */
	default List<ServiceSummaryDTO> toDTOWithSubservices(List<ServiceM> services, Locale locale) {
		// Agrupamos servicios padres
		List<ServiceSummaryDTO> parents = services.stream().filter(s -> s.getParentService() == null)
				.map(this::toFlatDTO).collect(Collectors.toList());

		// Agrupamos subservicios por parentId, ordenados por id
		Map<Long, List<ServiceSummaryDTO>> childrenByParentId = services.stream()
				.filter(s -> s.getParentService() != null).sorted(Comparator.comparing(ServiceM::getId))
				.collect(Collectors.groupingBy(s -> s.getParentService().getId(),
						Collectors.mapping(this::toFlatDTO, Collectors.toList())));

		// Asignamos subservicios
		for (ServiceSummaryDTO parent : parents) {
			List<ServiceSummaryDTO> subservices = childrenByParentId.get(parent.getId());
			if (subservices != null) {
				parent.setSubServices(subservices);
			}
		}

		// Ordenamos padres por nombre con Collator según idioma
		Collator collator = Collator.getInstance(locale);
		parents.sort(Comparator.comparing(ServiceSummaryDTO::getName, collator));

		return parents;
	}

}
