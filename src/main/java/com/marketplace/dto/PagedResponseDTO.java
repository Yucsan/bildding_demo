package com.marketplace.dto;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

/**
 * Response DTO for API requests that require pagination
 * 
 * @param <T> Type of the content being paginated
 */
@Getter
@Setter
public class PagedResponseDTO<T> {

	private List<T> content;

	private int pageNumber;

	private int pageSize;

	private long totalElements;

	private int totalPages;

	private boolean last;

	// Constructor
	public PagedResponseDTO(List<T> content, int pageNumber, int pageSize, long totalElements, int totalPages,
			boolean last) {
		this.content = content;
		this.pageNumber = pageNumber;
		this.pageSize = pageSize;
		this.totalElements = totalElements;
		this.totalPages = totalPages;
		this.last = last;
	}

	// Default constructor
	public PagedResponseDTO() {
	}
}
