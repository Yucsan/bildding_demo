package com.marketplace.mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import com.marketplace.dto.request.QuotePreviewDTO;
import com.marketplace.dto.request.ServicePreviewDTO;
import com.marketplace.entity.Project;

@Component
public class ProjectToQuotePreviewMapper {

	public QuotePreviewDTO map(Project project) {
		QuotePreviewDTO dto = new QuotePreviewDTO();
		dto.setProjectId(project.getId());
		dto.setTitle(project.getTitle());
		dto.setCity(project.getCity());
		dto.setCountry(project.getCountry());

		List<ServicePreviewDTO> services = project.getServices().stream().map(ps -> {
			ServicePreviewDTO s = new ServicePreviewDTO();
			s.setServiceId(ps.getService().getId());
			s.setCantidad(ps.getMeasurement());
			s.setRespuestas(List.of()); // si no manejas respuestas aún
			return s;
		}).toList();

		dto.setServices(services);
		return dto;
	}
}
