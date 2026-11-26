package com.marketplace.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.dto.ReviewDTO;
import com.marketplace.entity.Review;
import com.marketplace.mapper.ReviewMapper;
import com.marketplace.repository.ReviewRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ReviewService {
	private final ReviewRepository reviewRepository;
	private final ReviewMapper reviewMapper;

	public ReviewDTO createReview(ReviewDTO reviewDTO) {
		Review review = reviewMapper.toEntity(reviewDTO);
		review.setCreatedAt(LocalDateTime.now());
		return reviewMapper.toDTO(reviewRepository.save(review));
	}

	public Double getBidderRating(Long bidderId) {
		return reviewRepository.calculateAverageRating(bidderId);
	}

	public List<ReviewDTO> getReviewsByBidder(Long bidderId) {
		List<Review> reviewsByBidder = reviewRepository.findByBidderId(bidderId);
		return reviewsByBidder.stream().map(reviewMapper::toDTO).collect(Collectors.toList());
	}
}
