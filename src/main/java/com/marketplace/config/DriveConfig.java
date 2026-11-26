package com.marketplace.config;

import java.io.FileInputStream;
import java.io.InputStream;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpRequestInitializer;
import com.google.api.client.json.jackson2.JacksonFactory;
import com.google.api.services.drive.Drive;
import com.google.api.services.drive.DriveScopes;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.ServiceAccountCredentials;

@Configuration
public class DriveConfig {

	@Value("${google.drive.credentials.file-path}")
	private String credentialsFilePath;

	@Bean
	public Drive driveService() throws Exception {
		try (InputStream in = new FileInputStream(credentialsFilePath)) {
			GoogleCredentials creds = ServiceAccountCredentials.fromStream(in)
					.createScoped(List.of(DriveScopes.DRIVE_FILE, DriveScopes.DRIVE_METADATA));

			HttpRequestInitializer reqInit = new HttpCredentialsAdapter(creds);
			return new Drive.Builder(GoogleNetHttpTransport.newTrustedTransport(), JacksonFactory.getDefaultInstance(),
					reqInit).setApplicationName("Marketplace API").build();
		}
	}
}
