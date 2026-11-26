package com.marketplace.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.ServiceM;

import jakarta.transaction.Transactional;

/**
 * Repository interface for BidderService entity operations.
 */
@Repository
public interface BidderServiceRepository extends JpaRepository<BidderServiceM, Long> {

	List<BidderServiceM> findByBidderId(Long bidderId);

	List<BidderServiceM> findByServiceId(Long serviceId);

	List<BidderServiceM> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);

	void deleteAllByServiceId(Long serviceId);

	@Query("SELECT AVG(bs.price) FROM BidderServiceM bs WHERE bs.service.id = :serviceId")
	BigDecimal findAveragePriceForService(@Param("serviceId") Long serviceId);

	@Query("SELECT bs.service, COUNT(bs.bidder) as bidderCount "
			+ "FROM BidderServiceM bs GROUP BY bs.service ORDER BY bidderCount DESC")
	Page<Object[]> findMostPopularServices(Pageable pageable);

	@Query("""
				SELECT DISTINCT bs.service
				FROM BidderServiceM bs
				WHERE bs.bidder.id = :bidderId
				AND bs.service.parentService IS NULL
			""")
	List<ServiceM> findParentServicesByBidderId(@Param("bidderId") Long bidderId);

	List<BidderServiceM> findByServiceIdIn(List<Long> serviceIds);

	Optional<BidderServiceM> findByIdAndBidderId(Long id, Long bidderId);

	/** Borra la fila por id y bidder; devuelve nº de filas eliminadas */
	@Transactional
	int deleteByIdAndBidderId(Long id, Long bidderId);

	/** Nº de subservicios que le quedan al bidder bajo un mismo padre */
	@Query("""
			SELECT COUNT(bs)
			  FROM BidderServiceM bs
			 WHERE bs.bidder.id = :bidderId
			   AND bs.service.parentService.id = :parentId
			""")
	long countSubservicesByParent(Long bidderId, Long parentId);

	/**
	 * Devuélveme el BidderService junto con su Service y padre, para inspeccionarlo
	 */
	@Query("""
			SELECT bs
			  FROM BidderServiceM bs
			  JOIN FETCH bs.service s
			  LEFT JOIN FETCH s.parentService
			 WHERE bs.id = :id AND bs.bidder.id = :bidderId
			""")
	Optional<BidderServiceM> findByIdAndBidderIdWithParent(Long id, Long bidderId);

	@Query("""
			    SELECT DISTINCT ps.name
			    FROM BidderServiceM bs
			    JOIN bs.service s
			    JOIN s.parentService ps
			    WHERE bs.bidder.id = :bidderId
			""")
	List<String> findParentServiceNamesByBidderId(@Param("bidderId") Long bidderId);

	List<BidderServiceM> findByBidderIdAndServiceIdIn(Long bidderId, List<Long> serviceIds);

	List<BidderServiceM> findByBidderIdAndServiceId(Long bidderId, Long serviceId);

	void deleteAllByBidderId(Long bidderId);

	void deleteByBidderIdAndServiceId(Long bidderId, Long serviceId);

	boolean existsByIdAndBidder_Id(Long id, Long bidderId);

	@Query("SELECT DISTINCT bs.service FROM BidderServiceM bs WHERE bs.bidder.id = :bidderId")
	List<ServiceM> findServicesByBidderId(@Param("bidderId") Long bidderId);

}
