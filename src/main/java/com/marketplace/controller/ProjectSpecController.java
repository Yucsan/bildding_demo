package com.marketplace.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ProjectSpecDTO;
import com.marketplace.service.ProjectSpecService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/project-specs")
@RequiredArgsConstructor
public class ProjectSpecController {

	private final ProjectSpecService projectSpecService;

	@GetMapping("/{projectId}")
	public ResponseEntity<List<ProjectSpecDTO>> getByProjectId(@PathVariable Long projectId) {
		List<ProjectSpecDTO> specs = projectSpecService.getByProjectId(projectId);
		return ResponseEntity.ok(specs);
	}

	@GetMapping("{projectId}/options")
	public ResponseEntity<List<String>> getOptionTextsByProject(@PathVariable Long projectId) {
		List<String> texts = projectSpecService.getOptionTextsByProjectId(projectId);
		return ResponseEntity.ok(texts);
	}

	@PostMapping
	public ResponseEntity<ProjectSpecDTO> save(@RequestBody ProjectSpecDTO dto) {
		ProjectSpecDTO saved = projectSpecService.save(dto);
		return ResponseEntity.status(HttpStatus.CREATED).body(saved);
	}

	@PostMapping("/bulk/{projectId}")
	public ResponseEntity<List<ProjectSpecDTO>> saveAll(@PathVariable Long projectId,
			@RequestBody List<Long> optionIds) {

		List<ProjectSpecDTO> saved = projectSpecService.saveAll(projectId, optionIds);
		return ResponseEntity.status(HttpStatus.CREATED).body(saved);
	}
}
