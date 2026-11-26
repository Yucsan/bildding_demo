package com.marketplace.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.marketplace.dto.ProjectSpecsOptionDTO;
import com.marketplace.mapper.ProjectSpecsOptionMapper;
import com.marketplace.repository.ProjectSpecsOptionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectSpecsOptionService {
	private final ProjectSpecsOptionRepository repository;
	private final ProjectSpecsOptionMapper mapper;

	public List<ProjectSpecsOptionDTO> findAll() {
		return repository.findAll(Sort.by("optionGroup").ascending().and(Sort.by("displayOrder").ascending())).stream()
				.map(mapper::toDto).collect(Collectors.toList());
	}
}
