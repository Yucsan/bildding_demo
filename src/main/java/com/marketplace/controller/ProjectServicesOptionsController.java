package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ProjectServicesOptionsDTO;
import com.marketplace.service.ProjectServicesOptionsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/project-options")
@RequiredArgsConstructor
public class ProjectServicesOptionsController {

	private final ProjectServicesOptionsService optionsService;

	@GetMapping("/{projectId}")
	public ResponseEntity<List<ProjectServicesOptionsDTO>> getOptionsByProject(@PathVariable Long projectId) {
		return ResponseEntity.ok(optionsService.getOptionsByProjectId(projectId));
	}

	@PostMapping
	public ResponseEntity<ProjectServicesOptionsDTO> addOption(@RequestBody ProjectServicesOptionsDTO dto) {
		return ResponseEntity.ok(optionsService.saveOption(dto));
	}

	@DeleteMapping("/{projectId}")
	public ResponseEntity<Void> deleteAllOptions(@PathVariable Long projectId) {
		optionsService.deleteOptionsByProject(projectId);
		return ResponseEntity.noContent().build();
	}
}
