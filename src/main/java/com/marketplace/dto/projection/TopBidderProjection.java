package com.marketplace.dto.projection;

public interface TopBidderProjection {
	Long getId();

	String getName();

	String getSurname();

	String getCompanyName();

	Double getAverageRating();

	Long getReviewCount();

	Long getCompletedProjects();

	String getWorkplaceCities();

	String getProfileImageUrl();
}
