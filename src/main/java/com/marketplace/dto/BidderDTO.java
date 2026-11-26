package com.marketplace.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter

@NoArgsConstructor
public class BidderDTO extends UserDTO {
	private String profileImageUrl;
	private Long id;
	private String description;
	private Double averageRating;
	private Long reviewCount;
	private Integer experienceYears;
	private List<UserImageDTO> galleryImageUrls;
	private List<String> parentServices;
	private Integer completedProjects;
	private Integer completionRate;
	private BigDecimal price;
	private List<String> workplaceCities;
	private String workplaceCountry;

}
