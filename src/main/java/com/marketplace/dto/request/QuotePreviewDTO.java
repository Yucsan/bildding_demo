package com.marketplace.dto.request;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuotePreviewDTO {
	private Long userId;
	private Long projectId;
	@NotBlank(message = "El título del proyecto es obligatorio")
	@Size(max = 120, message = "El título no puede superar los 120 caracteres")
	private String title;
	private String city;
	private String country;
	private List<ServicePreviewDTO> services;

}
