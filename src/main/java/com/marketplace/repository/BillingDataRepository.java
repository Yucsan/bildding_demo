package com.marketplace.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.BillingData;

@Repository
public interface BillingDataRepository extends JpaRepository<BillingData, Long> {
	boolean existsByIdBidder(Long idBidder);

	BillingData findByIdBidder(Long idBidder);
}
