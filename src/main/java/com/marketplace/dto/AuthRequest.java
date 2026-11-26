package com.marketplace.dto;

import com.marketplace.entity.enums.UserRole;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthRequest {
	private String email;
	private String password;
	private UserRole role;
}
