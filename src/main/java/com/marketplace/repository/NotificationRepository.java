package com.marketplace.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.marketplace.entity.Notification;
import com.marketplace.entity.enums.NotificationType;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
	List<Notification> findByReadFalse();

	Optional<Notification> findFirstByNotificationTypeAndRelatedIdOrderByCreatedAtDesc(
			NotificationType notificationType, Long relatedId);

	List<Notification> findByRelatedIdAndUserId(Long relatedId, Long userId);

	List<Notification> findByRelatedIdAndNotificationTypeInOrderByCreatedAtAsc(Long relatedId,
			List<NotificationType> types);

}
