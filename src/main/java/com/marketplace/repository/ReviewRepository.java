package com.marketplace.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.Review;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

	List<Review> findByBidderId(Long bidderId);

	@Query("SELECT AVG(r.rating) FROM Review r WHERE r.bidder.id = :bidderId")
	Double calculateAverageRating(@Param("bidderId") Long bidderId);

	@Query("SELECT COUNT(r) FROM Review r WHERE r.bidder.id = :bidderId")
	Long countReviewsByBidder(Long bidderId);

	@Query("SELECT r.bidder, AVG(r.rating) as avgRating, COUNT(r) as reviewCount " + "FROM Review r GROUP BY r.bidder "
			+ "HAVING COUNT(r) >= 5 ORDER BY avgRating DESC")
	Page<Object[]> findTopRatedBidders(Pageable pageable);

	Page<Review> findByBidderIdOrderByCreatedAtDesc(Long bidderId, Pageable pageable);

	List<Review> findByRatingBetween(int minRating, int maxRating);
}
