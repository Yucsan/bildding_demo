package com.marketplace.notification;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.marketplace.service.EmailService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class NotificationEventListener {
	private final EmailService mail;

	@EventListener
	public void onNotificationCreated(NotificationCreatedEvent ev) {
		mail.sendNotificationEmail(ev.getNotification());
	}
}