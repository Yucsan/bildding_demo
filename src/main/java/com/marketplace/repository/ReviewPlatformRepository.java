package com.marketplace.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.ReviewPlatform;

@Repository
public interface ReviewPlatformRepository extends JpaRepository<ReviewPlatform, Long> {
	// Aquí puedes agregar métodos custom si lo necesitas en el futuro
}
