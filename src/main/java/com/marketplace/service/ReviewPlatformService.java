package com.marketplace.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.marketplace.dto.ReviewResponseDTO;
import com.marketplace.entity.ReviewPlatform;
import com.marketplace.entity.User;
import com.marketplace.repository.ReviewPlatformRepository;
import com.marketplace.repository.UserRepository;

@Service
public class ReviewPlatformService {

	@Autowired
	private ReviewPlatformRepository reviewRepository;

	@Autowired
	private UserRepository userRepository;

	public ReviewPlatform saveReview(Long userId, String message, Integer score) {
		User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

		ReviewPlatform review = new ReviewPlatform();
		review.setUser(user);
		review.setMessage(message);
		review.setScore(score);

		return reviewRepository.save(review);
	}

	public List<ReviewPlatform> getLatestReviews(int limit) {
		return reviewRepository.findAll().stream().sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
				.limit(limit).toList();
	}

	public List<ReviewResponseDTO> getLatestReviewDTOs(int limit) {
		return reviewRepository.findAll().stream().sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
				.limit(limit).map(r -> new ReviewResponseDTO(r.getUser().getId(), r.getUser().getUsername(),
						r.getUser().getName(), r.getMessage(), r.getScore()))
				.toList();
	}

	public ReviewResponseDTO updateReview(Long idReview, String message, Integer score) {
		ReviewPlatform review = reviewRepository.findById(idReview)
				.orElseThrow(() -> new RuntimeException("Review no encontrado"));

		review.setMessage(message);
		review.setScore(score);

		ReviewPlatform updated = reviewRepository.save(review);

		return new ReviewResponseDTO(updated.getIdReview(), updated.getUser().getUsername(),
				updated.getUser().getName(), updated.getMessage(), updated.getScore());

	}

}
