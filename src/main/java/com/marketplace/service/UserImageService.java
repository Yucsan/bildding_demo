package com.marketplace.service;

import java.io.IOException;
import java.util.List;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.google.api.services.drive.model.File;
import com.marketplace.dto.UserImageDTO;
import com.marketplace.entity.User;
import com.marketplace.entity.UserImage;
import com.marketplace.entity.enums.UserImageType;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.UserImageRepository;
import com.marketplace.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserImageService {
	private final UserRepository userRepository;
	private final UserImageRepository userImageRepository;
	private final DriveStorageService driveStorageService;

	public UserImageDTO addUserImage(Long userId, MultipartFile file, UserImageType type) throws IOException {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
		if (type == UserImageType.PROFILE && userImageRepository.existsByUserAndImageType(user, type)) {
			throw new BusinessException("Ya existe una imagen de tipo " + type);
		}
		// Sube a Drive
		File uploaded = driveStorageService.uploadFile(file.getInputStream(), file.getOriginalFilename(),
				file.getContentType());
		String viewUrl = "https://drive.google.com/uc?export=view&id=" + uploaded.getId();
		// Guarda en BD
		UserImage img = new UserImage();
		img.setUser(user);
		img.setDriveFileId(uploaded.getId());
		img.setImageUrl(viewUrl);
		img.setImageType(type);
		userImageRepository.save(img);
		return new UserImageDTO(img.getId(), img.getImageUrl(), type);
	}

	public List<UserImageDTO> getUserImages(Long userId) {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
		return user.getImages().stream()
				.map(img -> new UserImageDTO(img.getId(), img.getImageUrl(), img.getImageType())).toList();
	}

	public UserImageDTO updateUserImage(Long userId, MultipartFile file, UserImageType type) throws IOException {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
		UserImage existing = userImageRepository.findByUserAndImageType(user, type).orElse(null);
		// Si existía, elimínala de Drive
		if (existing != null) {
			driveStorageService.deleteFile(existing.getDriveFileId());
		} else {
			existing = new UserImage();
			existing.setUser(user);
			existing.setImageType(type);
		}
		File uploaded = driveStorageService.uploadFile(file.getInputStream(), file.getOriginalFilename(),
				file.getContentType());
		existing.setDriveFileId(uploaded.getId());
		String viewUrl = "https://drive.google.com/uc?export=view&id=" + uploaded.getId();
		existing.setImageUrl(viewUrl);
		userImageRepository.save(existing);
		return new UserImageDTO(existing.getId(), existing.getImageUrl(), type);
	}

	public void deleteUserImage(Long userId, Long imageId) throws IOException {
		User user = userRepository.findById(userId)
				.orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
		UserImage img = userImageRepository.findById(imageId)
				.orElseThrow(() -> new RuntimeException("Imagen no encontrada"));
		if (!img.getUser().getId().equals(user.getId())) {
			throw new RuntimeException("Sin permiso para eliminar");
		}
		driveStorageService.deleteFile(img.getDriveFileId());
		userImageRepository.delete(img);
	}
}
