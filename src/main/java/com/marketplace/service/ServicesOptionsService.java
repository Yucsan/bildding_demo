package com.marketplace.service;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.dto.ServicesOptionsDTO;
import com.marketplace.entity.ServicesOptions;
import com.marketplace.exception.BusinessException;
import com.marketplace.exception.ResourceNotFoundException;
import com.marketplace.mapper.ServicesOptionsMapper;
import com.marketplace.repository.ServicesOptionsRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ServicesOptionsService {
	private final ServicesOptionsRepository servicesOptionsRepository;
	private final ServicesOptionsMapper servicesOptionsMapper;

	/* getters */
	public List<ServicesOptionsDTO> getAllServicesOptions() {
		return servicesOptionsRepository.findAll().stream().map(servicesOptionsMapper::toDTO)
				.collect(Collectors.toList());
	}

	// Obtener titulos de las opciones
	public List<String> getUniqueTitlesByServiceId(Long serviceId) {
		return servicesOptionsRepository.findByServiceId(serviceId).stream().map(ServicesOptions::getTitle)
				.filter(Objects::nonNull).distinct().toList();
	}

	// Obtener opciones de un servicio
	public List<ServicesOptions> getByServiceId(Long serviceId) {
		return servicesOptionsRepository.findByServiceId(serviceId);
	}

	/* posts */
	public ServicesOptionsDTO createServiceOption(ServicesOptionsDTO dto) {
		ServicesOptions entity = servicesOptionsMapper.toEntity(dto);
		ServicesOptions saved = servicesOptionsRepository.save(entity);
		return servicesOptionsMapper.toDTO(saved);
	}

	/* puts */
	public ServicesOptionsDTO updateServiceOptions(Integer id, ServicesOptionsDTO dto) {
		ServicesOptions modify = servicesOptionsRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("ServiceOption no encontrada con ID: " + id));

		if (dto.getOrder() != null)
			modify.setOrder(dto.getOrder());
		if (dto.getText() != null)
			modify.setText(dto.getText());
		if (dto.getFieldType() != null)
			modify.setFieldType(dto.getFieldType());
		if (dto.getGroupNumber() != null)
			modify.setGroupNumber(dto.getGroupNumber());
		if (dto.getServiceId() != null)
			modify.setServiceId(dto.getServiceId());
		if (dto.getTitle() != null)
			modify.setTitle(dto.getTitle());
		ServicesOptions updated = servicesOptionsRepository.save(modify);
		return servicesOptionsMapper.toDTO(updated);
	}

	/* deletes */
	public String deleteServiceOption(Integer id) {
		if (!servicesOptionsRepository.existsById(id)) {
			throw new ResourceNotFoundException("Service Option with ID " + id + " removed successfully.");
		}

		try {
			servicesOptionsRepository.deleteById(id);
			return "Service Option with ID " + id + " removed successfully.";
		} catch (Exception e) {
			throw new BusinessException("Could not delete option with ID " + id + ": " + e.getMessage());
		}
	}

}
