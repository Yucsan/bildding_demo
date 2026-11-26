package com.marketplace.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.dto.ProjectClientGroupDTO;
import com.marketplace.entity.Project;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.ProjectStatus;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
	boolean existsByClientAndTitleIgnoreCase(User client, String title);

	List<Project> findByClientId(Long clientId);

	List<Project> findBySelectedBidderId(Long bidderId);

	Page<Project> findByStatus(ProjectStatus status, Pageable pageable);

	@Query("SELECT LOWER(TRIM(p.title)) FROM Project p WHERE p.client.id = :clientId")
	List<String> findTitlesByClientId(@Param("clientId") Long clientId);

	// Metodos para calculas los proyectos completados y tasa de finalizacion
	@Query("SELECT COUNT(p) FROM Project p WHERE p.selectedBidder.id = :bidderId AND p.status = 'COMPLETED'")
	Integer countCompletedProjects(Long bidderId);

	@Query("SELECT COUNT(p) FROM Project p WHERE p.selectedBidder.id = :bidderId")
	Integer countTotalProjects(Long bidderId);

	//
	@Query("SELECT p FROM Project p LEFT JOIN FETCH Review WHERE p.status = 'COMPLETED' ORDER BY p.createdAt DESC")
	Page<Project> findRecentCompletedProjectsWithReviews(Pageable pageable);

	@Query("SELECT ps.service, AVG(bs.price * ps.measurement) " + "FROM ProjectService ps JOIN BidderServiceM bs "
			+ "ON ps.service = bs.service AND ps.project.selectedBidder = bs.bidder " + "GROUP BY ps.service")
	List<Object[]> calculateAverageProjectCostByService();

	long countBySelectedBidderIdAndStatus(Long bidderId, ProjectStatus status);

	@Query("""
			    SELECT new com.marketplace.dto.ProjectClientGroupDTO(
			        p.client.id,
			        p.selectedBidder.id,
			        p.id,
			        p.description,
			        CAST(p.status AS string)
			    )
			    FROM Project p
			""")
	List<ProjectClientGroupDTO> findGroupedProjectSummaries();

	List<Project> findBySelectedBidderIdAndStatus(Long bidderId, ProjectStatus status);

	boolean existsByClientIdAndTitleIgnoreCase(Long clientId, String title);

	Optional<Project> findByIdAndClientIdAndStatus(Long id, Long clientId, ProjectStatus status);

	List<Project> findByStatusAndCreatedAtBefore(ProjectStatus status, LocalDateTime date);

	@Query("SELECT p.status FROM Project p WHERE p.id = :id")
	ProjectStatus findStatusById(@Param("id") Long id);

	List<Project> findByClientIdOrderByLastDateStatusChangeDesc(Long clientId);

	List<Project> findBySelectedBidderIdOrderByLastDateStatusChangeDesc(Long bidderId);

	@Query("SELECT COUNT(p) FROM Project p WHERE YEAR(p.createdAt) = :year")
	long countByYear(@Param("year") int year);

}
