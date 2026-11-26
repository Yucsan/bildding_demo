package com.marketplace.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.dto.UserImageDTO;
import com.marketplace.entity.User;
import com.marketplace.entity.UserImage;
import com.marketplace.entity.enums.UserImageType;

@Repository
public interface UserImageRepository extends JpaRepository<UserImage, Long> {

	Optional<UserImage> findByUserAndImageType(User user, UserImageType type);

	boolean existsByUserAndImageType(User user, UserImageType type);

	@Query("SELECT new com.marketplace.dto.UserImageDTO(i.id, i.imageUrl, i.imageType) "
			+ "FROM UserImage i WHERE i.user.id = :userId AND i.imageType = 'PROFILE'")
	Optional<UserImageDTO> findProfileImageByUserId(@Param("userId") Long userId);

	@Query("SELECT i.imageUrl FROM UserImage i WHERE i.user.id = :userId AND i.imageType = 'PROFILE'")
	Optional<String> findProfileImageUrlByUserId(@Param("userId") Long userId);

	List<UserImage> findAllByUser(User user);

	List<UserImage> findAllByUserAndImageType(User user, UserImageType type);

	List<UserImage> findByUserId(Long userId);
}
