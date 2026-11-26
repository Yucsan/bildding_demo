package com.marketplace.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectService;

import jakarta.transaction.Transactional;

@Repository
public interface ProjectServiceRepository extends JpaRepository<ProjectService, Long> {
	void deleteAllByProject(Project project);

	@Modifying
	@Transactional
	void deleteByProject(Project project);

	List<ProjectService> findByProjectId(Long projectId);
}
