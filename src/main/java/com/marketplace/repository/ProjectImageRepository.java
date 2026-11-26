package com.marketplace.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectImage;
import com.marketplace.entity.enums.UserImageType;

@Repository
public interface ProjectImageRepository extends JpaRepository<ProjectImage, Long> {
	Optional<ProjectImage> findByProjectAndImageType(Project project, UserImageType type);
}
