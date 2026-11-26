package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ServicesOptionsDTO;
import com.marketplace.entity.ServicesOptions;
import com.marketplace.service.ServicesOptionsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/services/options")
@RequiredArgsConstructor
public class ServiceOptionsController {
	private final ServicesOptionsService servicesOptionsService;

	/* Getters */
	@GetMapping
	public ResponseEntity<List<ServicesOptionsDTO>> getServicesOptions() {
		return ResponseEntity.ok(servicesOptionsService.getAllServicesOptions());
	}

	@GetMapping("/by-service/{serviceId}")
	public ResponseEntity<List<ServicesOptions>> getByServiceId(@PathVariable Long serviceId) {
		return ResponseEntity.ok(servicesOptionsService.getByServiceId(serviceId));
	}

	@GetMapping("/titles/by-service/{serviceId}")
	public ResponseEntity<List<String>> getTitlesByServiceId(@PathVariable Long serviceId) {
		return ResponseEntity.ok(servicesOptionsService.getUniqueTitlesByServiceId(serviceId));
	}

	/* Posts */
	@PostMapping
	public ResponseEntity<ServicesOptionsDTO> createServiceOption(@RequestBody ServicesOptionsDTO dto) {
		ServicesOptionsDTO created = servicesOptionsService.createServiceOption(dto);
		return ResponseEntity.ok(created);
	}

	/* Puts */
	@PutMapping("/{id}")
	public ResponseEntity<ServicesOptionsDTO> updateServiceOption(@PathVariable Integer id,
			@RequestBody ServicesOptionsDTO dto) {
		ServicesOptionsDTO updated = servicesOptionsService.updateServiceOptions(id, dto);
		return ResponseEntity.ok(updated);
	}

	/* deletes */
	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteServiceOption(@PathVariable Integer id) {
		String result = servicesOptionsService.deleteServiceOption(id);
		return ResponseEntity.ok(result);
	}

}
