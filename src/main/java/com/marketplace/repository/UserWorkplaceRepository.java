package com.marketplace.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.marketplace.entity.UserWorkplace;

public interface UserWorkplaceRepository extends JpaRepository<UserWorkplace, Long> {

	// Obtener todos los lugares de trabajo de un usuario
	List<UserWorkplace> findByUserId(Long userId);

	// Obtener el más reciente (si lo necesitas)
	@Query("""
				SELECT uw FROM UserWorkplace uw
				WHERE uw.user.id = :userId
				ORDER BY uw.createdAt DESC
			""")
	List<UserWorkplace> findLatestByUserId(@Param("userId") Long userId,
			org.springframework.data.domain.Pageable pageable);
}
