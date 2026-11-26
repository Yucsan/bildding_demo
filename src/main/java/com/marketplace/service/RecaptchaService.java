package com.marketplace.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.marketplace.dto.RecaptchaResponseDTO;

@Service
public class RecaptchaService {
	@Value("${recaptcha.secret}")
	private String secret;
	@Value("${recaptcha.verify-url}")
	private String verifyUrl;

	private final RestTemplate rest = new RestTemplate();

	public boolean verifyToken(String token) {
		String url = String.format("%s?secret=%s&response=%s", verifyUrl, secret, token);
		RecaptchaResponseDTO resp = rest.postForObject(url, null, RecaptchaResponseDTO.class);
		return resp != null && resp.isSuccess();
	}
}
