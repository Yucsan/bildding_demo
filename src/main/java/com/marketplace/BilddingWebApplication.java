package com.marketplace;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

/**
 * Main application class for the Construction Marketplace application. Enables
 * JPA auditing, scheduling, and web security.
 */
@SpringBootApplication(scanBasePackages = "com.marketplace")
@EnableJpaAuditing
@EnableScheduling
@EnableWebSecurity
public class BilddingWebApplication {

	public static void main(String[] args) {
		SpringApplication.run(BilddingWebApplication.class, args);
	}

}
