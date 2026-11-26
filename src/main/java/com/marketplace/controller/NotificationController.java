package com.marketplace.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.BidderNotificationRespDTO;
import com.marketplace.mapper.NotificationMapper;
import com.marketplace.service.NotificationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

	private final NotificationService notificationService;
	private final NotificationMapper notificationMapper;

	@GetMapping("/project/{projectId}/increment-response")
	public ResponseEntity<BidderNotificationRespDTO> getIncrementResponse(@PathVariable Long projectId) {
		return notificationService.getIncrementPriceResponseForProject(projectId)
				.map(notificationMapper::toBidderNotificationDTO) // 💡 convierte a DTO
				.map(ResponseEntity::ok).orElse(ResponseEntity.noContent().build());
	}

}
