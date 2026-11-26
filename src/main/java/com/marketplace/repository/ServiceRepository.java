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

import com.marketplace.dto.ServiceSummaryDTO;
import com.marketplace.entity.ServiceM;

@Repository
public interface ServiceRepository extends JpaRepository<ServiceM, Long> {

	List<ServiceM> findByParentServiceIsNull();

	List<ServiceM> findAllByOrderByParentServiceIdAscIdAsc();

	List<ServiceM> findByParentServiceId(Long parentId);

	@Query("SELECT s.id, s.name FROM ServiceM s WHERE s.parentService IS NULL")
	List<ServiceSummaryDTO> findAllParentServicesSummary();

	Page<ServiceM> findByNameContainingIgnoreCase(String keyword, Pageable pageable);

	@Query("SELECT s FROM ServiceM s JOIN s.bidderServices bs "
			+ "GROUP BY s.id HAVING AVG(bs.price) BETWEEN :minPrice AND :maxPrice")
	List<ServiceM> findServicesByPriceRange(@Param("minPrice") BigDecimal minPrice,
			@Param("maxPrice") BigDecimal maxPrice);

	@Query("SELECT s FROM ServiceM s LEFT JOIN FETCH s.parentService WHERE s.id = :id")
	Optional<ServiceM> findByIdWithParent(@Param("id") Long id);
}