package com.marketplace.dto;

import com.marketplace.entity.enums.UserImageType;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectImageDTO {
	private Long id;
	private String imageUrl;
	private UserImageType type;
}
