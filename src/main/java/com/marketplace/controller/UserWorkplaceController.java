package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.UserWorkplaceDTO;
import com.marketplace.service.UserWorkplaceService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/userWorkplaces")
@RequiredArgsConstructor
public class UserWorkplaceController {

	private final UserWorkplaceService userWorkplaceService;

	@GetMapping("/all")
	public ResponseEntity<List<UserWorkplaceDTO>> list(Authentication auth) {
		Long userId = Long.parseLong(auth.getName());
		List<UserWorkplaceDTO> list = userWorkplaceService.findByUser(userId);
		return ResponseEntity.ok(list);
	}

	@GetMapping("/{id}")
	public ResponseEntity<Object> getCurrentBidder(@PathVariable Long id) {
		return ResponseEntity.ok(userWorkplaceService.findByUser(id));
	}

	@PostMapping("/add")
	public ResponseEntity<UserWorkplaceDTO> create(Authentication auth, @RequestBody UserWorkplaceDTO dto) {

		Long userId = Long.parseLong(auth.getName());
		UserWorkplaceDTO created = userWorkplaceService.createOrUpdate(userId, dto);
		return ResponseEntity.status(201).body(created);
	}

	@PutMapping("/edit/{workplaceId}")
	public ResponseEntity<UserWorkplaceDTO> update(Authentication auth, @PathVariable Long workplaceId,
			@RequestBody UserWorkplaceDTO dto) {

		Long userId = Long.parseLong(auth.getName());
		dto.setId(workplaceId);
		UserWorkplaceDTO updated = userWorkplaceService.createOrUpdate(userId, dto);
		return ResponseEntity.ok(updated);
	}

	@DeleteMapping("/delete/{workplaceId}")
	public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long workplaceId) {

		Long userId = Long.parseLong(auth.getName());
		userWorkplaceService.delete(userId, workplaceId);
		return ResponseEntity.noContent().build();
	}
}
