package com.marketplace.util;

import java.util.UUID;

import org.springframework.stereotype.Component;

@Component
public class UniqueIdGenerator {
	public String generateUniqueId() {
		return UUID.randomUUID().toString();
	}
}
