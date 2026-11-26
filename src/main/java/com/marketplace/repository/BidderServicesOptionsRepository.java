package com.marketplace.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.marketplace.entity.BidderServicesOptions;

public interface BidderServicesOptionsRepository extends JpaRepository<BidderServicesOptions, Long> {

	Optional<BidderServicesOptions> findByBidderServiceIdAndOptionId(Long bsId, Integer optId);

	List<BidderServicesOptions> findByBidderServiceIdAndOptionIdIn(Long bidderServiceId, List<Integer> optionIds);

	List<BidderServicesOptions> findByBidderServiceId(Long bidderServiceId);

	/** Todas las opciones (y sus precios) de un bidder, sin duplicados */
	@Query("""
			SELECT o
			FROM   BidderServicesOptions  o
			       JOIN o.bidderService   bs
			WHERE  bs.bidder.id = :bidderId
			""")
	List<BidderServicesOptions> findByBidderId(Long bidderId);

}
