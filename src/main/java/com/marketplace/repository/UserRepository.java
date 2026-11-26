package com.marketplace.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.BidderServicesOptions;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.UserRole;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByEmail(String email);

	Optional<User> findByEmailAndRole(String email, UserRole role);

	Optional<User> findByUsername(String username);

	List<User> findByRoleAndVerified(UserRole role, boolean verified);

	Optional<User> findByNif(String nif);

	@Query(value = """
			SELECT distinct u.*
			FROM dbo.users u
			JOIN dbo.users_workplaces uw ON uw.user_id = u.id
			WHERE u.role = 'BIDDER'
			  AND u.deleted_at IS NULL
			  AND LOWER(uw.city) = LOWER(:city)
			  AND u.id IN (
			      SELECT bs.bidder_id
			      FROM dbo.bidder_services bs
			      WHERE bs.service_id IN (:serviceIds)
			      GROUP BY bs.bidder_id
			      HAVING COUNT(DISTINCT bs.service_id) = :requiredServiceCount
			  )
			""", countQuery = """
			SELECT COUNT(*) FROM (
			    SELECT u.id
			    FROM dbo.users u
			    JOIN dbo.users_workplaces uw ON uw.user_id = u.id
			    WHERE u.role = 'BIDDER'
			      AND u.deleted_at IS NULL
			      AND LOWER(uw.city) = LOWER(:city)
			      AND u.id IN (
			          SELECT bs.bidder_id
			          FROM dbo.bidder_services bs
			          WHERE bs.service_id IN (:serviceIds)
			          GROUP BY bs.bidder_id
			          HAVING COUNT(DISTINCT bs.service_id) = :requiredServiceCount
			      )
			    GROUP BY u.id
			) sub
			""", nativeQuery = true)
	Page<User> findBiddersByCityAndAllRequiredServices(@Param("city") String city,
			@Param("serviceIds") List<Long> serviceIds, @Param("requiredServiceCount") int requiredServiceCount,
			Pageable pageable);

	@Query("""
			    SELECT u
			    FROM User u
			    WHERE u.role = 'BIDDER'
			      AND u.deletedAt IS NULL
			      AND EXISTS (
			          SELECT 1 FROM UserWorkplace w
			          WHERE w.user = u AND LOWER(w.city) = LOWER(:city)
			      )
			""")
	Page<User> findBiddersByCity(@Param("city") String city, Pageable pageable);

	@Query("""
			    SELECT u
			    FROM User u
			    LEFT JOIN u.reviews r
			    WHERE u.role = 'BIDDER'
			      AND u.deletedAt IS NULL
			      AND EXISTS (
			          SELECT 1 FROM UserWorkplace w
			          WHERE w.user = u AND LOWER(w.city) = LOWER(:city)
			      )
			    GROUP BY u
			    ORDER BY COUNT(r.id) DESC
			""")
	List<User> findTopBiddersByCity(@Param("city") String city, Pageable pageable);

	@Query("""
			SELECT u, AVG(r.rating) AS avgRating, COUNT(r.id) AS reviewCount,
			       (SELECT COUNT(p.id) FROM Project p WHERE p.selectedBidder.id = u.id AND p.status = 'COMPLETED') AS completedProjects
			FROM User u
			LEFT JOIN u.reviews r
			WHERE u.role = 'BIDDER' AND u.deletedAt IS NULL
			GROUP BY u.id
			""")
	Page<Object[]> findBiddersWithStats(Pageable pageable);

	@Query("""

			SELECT DISTINCT uw.user FROM UserWorkplace uw WHERE LOWER(uw.city) = LOWER(:city) AND LOWER(uw.country) = LOWER(:country) AND uw.user.role = 'BIDDER' AND uw.user.deletedAt IS NULL """)
	List<User> findBiddersByCityAndCountryIgnoreCase(@Param("city") String city, @Param("country") String country);

	@Query("SELECT u FROM User u WHERE u.role = 'BIDDER' AND u.deletedAt IS NULL")
	List<User> findAllBidders();

	@Query("SELECT DISTINCT u FROM User u JOIN u.reviews r " + "GROUP BY u.id HAVING AVG(r.rating) >= :minRating")
	Page<User> findBiddersByMinimumRating(@Param("minRating") double minRating, Pageable pageable);

	@Query("SELECT DISTINCT bs.bidder FROM BidderServiceM bs WHERE bs.service.id = :serviceId")
	List<User> findBiddersByService(@Param("serviceId") Long serviceId);

	@Query("SELECT COUNT(p) FROM Project p WHERE p.selectedBidder.id = :bidderId AND p.status = 'COMPLETED'")
	Long countCompletedProjects(@Param("bidderId") Long bidderId);

	@Query("""
			    SELECT o FROM BidderServicesOptions o
			    WHERE o.bidderService.bidder.id = :bidderId
			      AND o.bidderService.service.id IN :serviceIds
			      AND o.option.id IN :optionIds
			""")
	List<BidderServicesOptions> findAllByBidderAndServiceIdsAndOptionIds(@Param("bidderId") Long bidderId,
			@Param("serviceIds") List<Long> serviceIds, @Param("optionIds") List<Long> optionIds);

	List<User> findByCityIgnoreCase(String city);

	Page<User> findByRole(UserRole role, Pageable pageable);

	boolean existsByEmailAndRole(String email, UserRole role);

	boolean existsByNifAndRole(String nif, UserRole role);

	boolean existsByNif(String nif);

	boolean existsByNifAndIdNot(String nif, Long id);
}