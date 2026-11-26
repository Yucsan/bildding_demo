package com.marketplace.controller;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.marketplace.dto.UserImageDTO;
import com.marketplace.entity.UserImage;
import com.marketplace.entity.enums.UserImageType;
import com.marketplace.repository.UserImageRepository;
import com.marketplace.security.CustomUserDetails;
import com.marketplace.service.DriveStorageService;
import com.marketplace.service.UserImageService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/images")
@RequiredArgsConstructor
public class UserImageController {
	private final UserImageService userImageService;

	private final UserImageRepository userImageRepository;

	private final DriveStorageService driveStorageService;

	/**
	 * Listar todas las imágenes del usuario autenticado
	 */
	@GetMapping("/me")
	public ResponseEntity<List<UserImageDTO>> getMyImages(@AuthenticationPrincipal CustomUserDetails principal) {
		List<UserImageDTO> images = userImageService.getUserImages(principal.getId());
		return ResponseEntity.ok(images);
	}

	@GetMapping("/{bidderId}")
	public ResponseEntity<List<UserImageDTO>> getImagesBidder(@PathVariable Long bidderId) {
		List<UserImageDTO> images = userImageService.getUserImages(bidderId);
		return ResponseEntity.ok(images);
	}

	@GetMapping(value = "/{imageId}/raw", produces = MediaType.IMAGE_JPEG_VALUE)
	public ResponseEntity<InputStreamResource> getMyImageRaw(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long imageId) throws IOException {
		// 1) Asegúrar de que la imagen existe
		UserImage img = userImageRepository.findById(imageId)
				.orElseThrow(() -> new RuntimeException("Imagen no encontrada"));
		if (!img.getUser().getId().equals(principal.getId())) {
			throw new RuntimeException("Sin permiso");
		}

		// 2) Descarga el bytes desde Drive
		InputStream in = driveStorageService.downloadFile(img.getDriveFileId());
		InputStreamResource resource = new InputStreamResource(in);

		// 3) obtener el mimeType
		String mime = driveStorageService.getMimeType(img.getDriveFileId());
		MediaType contentType = mime != null ? MediaType.parseMediaType(mime) : MediaType.IMAGE_JPEG;

		return ResponseEntity.ok().contentType(contentType).body(resource);
	}

	@GetMapping(value = "/{imageId}/public-raw", produces = MediaType.IMAGE_JPEG_VALUE)
	public ResponseEntity<InputStreamResource> getImagePublicRaw(@PathVariable Long imageId) throws IOException {
		UserImage img = userImageRepository.findById(imageId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

		if (img.getDriveFileId() == null || img.getDriveFileId().isBlank()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Imagen sin archivo asociado en Drive");
		}

		InputStream in = driveStorageService.downloadFile(img.getDriveFileId());
		InputStreamResource resource = new InputStreamResource(in);
		String mime = driveStorageService.getMimeType(img.getDriveFileId());
		MediaType contentType = mime != null ? MediaType.parseMediaType(mime) : MediaType.IMAGE_JPEG;

		return ResponseEntity.ok().contentType(contentType).body(resource);
	}

	/**
	 * Subir una nueva imagen (perfil, background, etc.)
	 */
	@PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<UserImageDTO> addMyImage(@AuthenticationPrincipal CustomUserDetails principal,
			@RequestParam("file") MultipartFile file, @RequestParam("type") UserImageType type) throws IOException {
		UserImageDTO created = userImageService.addUserImage(principal.getId(), file, type);
		return ResponseEntity.status(HttpStatus.CREATED).body(created);
	}

	/**
	 * Reemplazar la imagen de un tipo concreto (PROFILE, BACKGROUND…)
	 */
	@PutMapping(value = "/{type}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<UserImageDTO> updateMyImage(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable UserImageType type, @RequestParam("file") MultipartFile file) throws IOException {
		UserImageDTO updated = userImageService.updateUserImage(principal.getId(), file, type);
		return ResponseEntity.ok(updated);
	}

	/**
	 * Borrar una imagen por su ID
	 */
	@DeleteMapping("/{imageId}")
	public ResponseEntity<Void> deleteMyImage(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long imageId) throws IOException {
		userImageService.deleteUserImage(principal.getId(), imageId);
		return ResponseEntity.noContent().build();
	}
}
