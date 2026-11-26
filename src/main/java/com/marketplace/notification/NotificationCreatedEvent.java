package com.marketplace.notification;

import com.marketplace.entity.Notification;

public class NotificationCreatedEvent {
	private final Notification notification;

	public NotificationCreatedEvent(Object src, Notification notification) {
		this.notification = notification;
	}

	public Notification getNotification() {
		return notification;
	}
}