package com.marketplace.dto;

import java.time.LocalDateTime;

import com.marketplace.entity.enums.NotificationType;

import lombok.Data;

@Data
public class BidderNotificationRespDTO {
	private String title;
	private String message;
	private NotificationType notificationType;
	private Long relatedId;
	private LocalDateTime createdAt;
}
