package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ProjectSpecsOptionDTO;
import com.marketplace.service.ProjectSpecsOptionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/project-specs-options")
@RequiredArgsConstructor
public class ProjectSpecsOptionController {
	private final ProjectSpecsOptionService service;

	@GetMapping
	public ResponseEntity<List<ProjectSpecsOptionDTO>> getAll() {
		return ResponseEntity.ok(service.findAll());
	}
}
