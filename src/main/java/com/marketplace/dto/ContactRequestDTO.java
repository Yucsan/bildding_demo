package com.marketplace.dto;

import lombok.Data;

@Data
public class ContactRequestDTO {

	private String nombre;
	private String email;
	private String telefono;
	private String mensaje;
	private String captchaToken;
}
