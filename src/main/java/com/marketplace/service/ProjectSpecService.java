package com.marketplace.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import com.marketplace.dto.ProjectSpecDTO;
import com.marketplace.entity.ProjectSpec;
import com.marketplace.entity.ProjectSpecsOption;
import com.marketplace.exception.DuplicateProjectSpecException;
import com.marketplace.mapper.ProjectSpecMapper;
import com.marketplace.repository.ProjectSpecRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectSpecService {
	private final ProjectSpecRepository projectSpecRepository;
	private final ProjectSpecMapper projectSpecMapper;

	public List<ProjectSpecDTO> getByProjectId(Long projectId) {
		return projectSpecRepository.findByProjectId(projectId).stream().map(projectSpecMapper::toDto)
				.collect(Collectors.toList());
	}

	public List<String> getOptionTextsByProjectId(Long projectId) {
		return projectSpecRepository.findTextsByProjectId(projectId);
	}

	public ProjectSpecDTO save(ProjectSpecDTO dto) {
		try {
			ProjectSpec entity = projectSpecMapper.toEntity(dto);
			ProjectSpec saved = projectSpecRepository.save(entity);
			return projectSpecMapper.toDto(saved);
		} catch (DataIntegrityViolationException e) {
			throw new DuplicateProjectSpecException("Ya existe una combinación projectId + optionId.");
		}
	}

	public List<ProjectSpecDTO> saveAll(Long projectId, List<Long> optionIds) {
		try {
			List<ProjectSpec> entities = optionIds.stream().map(optionId -> {
				ProjectSpec spec = new ProjectSpec();
				spec.setProjectId(projectId);
				ProjectSpecsOption option = new ProjectSpecsOption();
				option.setIdOption(optionId);
				spec.setOption(option);
				return spec;
			}).collect(Collectors.toList());

			List<ProjectSpec> saved = projectSpecRepository.saveAll(entities);
			return saved.stream().map(projectSpecMapper::toDto).collect(Collectors.toList());
		} catch (DataIntegrityViolationException e) {
			throw new DuplicateProjectSpecException("Alguna opción ya está registrada para este proyecto.");
		}
	}

}
