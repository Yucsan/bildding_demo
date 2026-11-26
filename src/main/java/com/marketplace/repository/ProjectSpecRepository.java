package com.marketplace.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.marketplace.entity.ProjectSpec;

public interface ProjectSpecRepository extends JpaRepository<ProjectSpec, Long> {
	List<ProjectSpec> findByProjectId(Long projectId);

	@Query("""
			    SELECT pso.text
			    FROM ProjectSpec ps
			    JOIN ps.option pso
			    WHERE ps.project.id = :projectId
			""")
	List<String> findTextsByProjectId(@Param("projectId") Long projectId);
}