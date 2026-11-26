package com.marketplace.dto;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProjectSpecSaveRequest {
	private Long projectId;
	private List<Long> optionIds;
}