package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ReviewDTO;
import com.marketplace.service.ReviewService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {
	private final ReviewService reviewService;

	@PostMapping
	public ResponseEntity<ReviewDTO> createReview(@RequestBody ReviewDTO reviewDTO) {
		return ResponseEntity.ok(reviewService.createReview(reviewDTO));
	}

	@GetMapping("/bidder/{bidderId}/rating")
	public ResponseEntity<Double> getBidderRating(@PathVariable Long bidderId) {
		return ResponseEntity.ok(reviewService.getBidderRating(bidderId));
	}

	@GetMapping("/bidder/{bidderId}")
	public ResponseEntity<List<ReviewDTO>> getReviewsByBidder(@PathVariable Long bidderId) {
		return ResponseEntity.ok(reviewService.getReviewsByBidder(bidderId));
	}

}
