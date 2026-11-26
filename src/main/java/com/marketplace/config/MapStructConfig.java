package com.marketplace.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import com.marketplace.mapper.ProjectServiceMapper;
import com.marketplace.mapper.ProjectServiceMapperDecorator;
import com.marketplace.repository.ProjectServicesOptionsRepository;

@Configuration
public class MapStructConfig {

	@Bean
	@Primary
	public ProjectServiceMapperDecorator projectServiceMapperDecorator(ProjectServiceMapper delegate,
			ProjectServicesOptionsRepository optionsRepository) {
		return new ProjectServiceMapperDecorator(delegate, optionsRepository);
	}
}
