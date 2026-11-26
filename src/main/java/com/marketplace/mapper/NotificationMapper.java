package com.marketplace.mapper;

import org.springframework.stereotype.Component;

import com.marketplace.dto.BidderNotificationRespDTO;
import com.marketplace.entity.Notification;

@Component
public class NotificationMapper {

	public BidderNotificationRespDTO toBidderNotificationDTO(Notification n) {
		if (n == null) {
			return null;
		}

		BidderNotificationRespDTO dto = new BidderNotificationRespDTO();
		dto.setTitle(n.getTitle());
		dto.setMessage(n.getMessage());
		dto.setNotificationType(n.getNotificationType());
		dto.setRelatedId(n.getRelatedId());
		dto.setCreatedAt(n.getCreatedAt());

		return dto;
	}
}
