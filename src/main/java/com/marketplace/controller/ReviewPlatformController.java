package com.marketplace.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ReviewRequestDTO;
import com.marketplace.dto.ReviewResponseDTO;
import com.marketplace.dto.ReviewUpdateDTO;
import com.marketplace.entity.ReviewPlatform;
import com.marketplace.service.ReviewPlatformService;

@RestController
@RequestMapping("/platform/reviews")
@CrossOrigin(origins = "*") // ajusta si quieres restringir el origen
public class ReviewPlatformController {

	@Autowired
	private ReviewPlatformService reviewService;

	@PostMapping
	public ReviewPlatform createReview(@RequestBody ReviewRequestDTO dto) {
		return reviewService.saveReview(dto.getUserId(), dto.getMessage(), dto.getScore());
	}

	@GetMapping
	public List<ReviewResponseDTO> getLatestReviews(@RequestParam(defaultValue = "10") int limit) {
		return reviewService.getLatestReviewDTOs(limit);
	}

	@PutMapping
	public ReviewResponseDTO updateReview(@RequestBody ReviewUpdateDTO dto) {
		return reviewService.updateReview(dto.getIdReview(), dto.getMessage(), dto.getScore());
	}

}