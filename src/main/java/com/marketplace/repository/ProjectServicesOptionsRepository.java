// ProjectServicesOptionsRepository.java
package com.marketplace.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectServicesOptions;

@Repository
public interface ProjectServicesOptionsRepository extends JpaRepository<ProjectServicesOptions, Long> {
	List<ProjectServicesOptions> findByProject(Project project);

	// Buscar todas las opciones por ID de proyecto
	List<ProjectServicesOptions> findByProjectId(Long projectId);

	// Eliminar todas las opciones por ID de proyecto
	void deleteByProjectId(Long projectId);

	@Modifying
	@Query("DELETE FROM ProjectServicesOptions p WHERE p.project = :project")
	void deleteByProject(@Param("project") Project project);
}
