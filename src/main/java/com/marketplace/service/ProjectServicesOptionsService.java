package com.marketplace.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.dto.ProjectServicesOptionsDTO;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectServicesOptions;
import com.marketplace.entity.ServicesOptions;
import com.marketplace.exception.BusinessException;
import com.marketplace.mapper.ProjectServicesOptionsMapper;
import com.marketplace.repository.ProjectRepository;
import com.marketplace.repository.ProjectServicesOptionsRepository;
import com.marketplace.repository.ServicesOptionsRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectServicesOptionsService {

	private final ProjectServicesOptionsRepository optionsRepository;
	private final ProjectRepository projectRepository;
	private final ServicesOptionsRepository servicesOptionsRepository;
	private final ProjectServicesOptionsMapper optionsMapper;

	public List<ProjectServicesOptionsDTO> getOptionsByProjectId(Long projectId) {
		return optionsRepository.findByProjectId(projectId).stream().map(option -> {
			ProjectServicesOptionsDTO dto = optionsMapper.toDto(option);
			ServicesOptions optionDetails = servicesOptionsRepository.findById(option.getOptionId().intValue())
					.orElse(null);
			if (optionDetails != null) {
				dto.setOptionText(optionDetails.getText());
				dto.setServiceId(optionDetails.getServiceId());
			}
			return dto;
		}).collect(Collectors.toList());
	}

	public ProjectServicesOptionsDTO saveOption(ProjectServicesOptionsDTO dto) {
		Project project = projectRepository.findById(dto.getProjectId())
				.orElseThrow(() -> new BusinessException("Proyecto no encontrado"));
		ProjectServicesOptions entity = optionsMapper.toEntity(dto);
		entity.setProject(project);
		ProjectServicesOptions saved = optionsRepository.save(entity);
		return optionsMapper.toDto(saved);
	}

	public void deleteOptionsByProject(Long projectId) {
		optionsRepository.deleteByProjectId(projectId);
	}
}
