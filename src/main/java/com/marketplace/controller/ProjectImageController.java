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

import com.marketplace.dto.ProjectImageDTO;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectImage;
import com.marketplace.entity.enums.UserImageType;
import com.marketplace.repository.ProjectImageRepository;
import com.marketplace.repository.ProjectRepository;
import com.marketplace.security.CustomUserDetails;
import com.marketplace.service.DriveStorageService;
import com.marketplace.service.ProjectImageService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/projects-images")
@RequiredArgsConstructor
public class ProjectImageController {
	private final ProjectImageService projectImageService;
	private final ProjectRepository projectRepository;
	private final ProjectImageRepository projectImageRepository;
	private final DriveStorageService driveStorageService;

	/**
	 * Lista todas las imágenes de un proyecto (cliente y bidder autorizados)
	 */
	@GetMapping("/{projectId}")
	public ResponseEntity<List<ProjectImageDTO>> getProjectImages(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long projectId) {

		// Validar acceso: solo client o selectedBidder
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));
		Long userId = principal.getId();
		if (!project.getClient().getId().equals(userId)
				&& (project.getSelectedBidder() == null || !project.getSelectedBidder().getId().equals(userId))) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para ver estas imágenes");
		}

		List<ProjectImageDTO> images = projectImageService.getProjectImages(projectId);
		return ResponseEntity.ok(images);
	}

	/**
	 * Descarga la imagen en bruto (solo client o selectedBidder)
	 */
	@GetMapping(value = "/{projectId}/{imageId}/raw", produces = MediaType.IMAGE_JPEG_VALUE)
	public ResponseEntity<InputStreamResource> getProjectImageRaw(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long projectId, @PathVariable Long imageId) throws IOException {

		ProjectImage img = projectImageRepository.findById(imageId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Imagen no encontrada"));
		if (!img.getProject().getId().equals(projectId)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La imagen no pertenece a este proyecto");
		}

		Project project = img.getProject();
		Long userId = principal.getId();
		if (!project.getClient().getId().equals(userId)
				&& (project.getSelectedBidder() == null || !project.getSelectedBidder().getId().equals(userId))) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para descargar esta imagen");
		}

		InputStream in = driveStorageService.downloadFile(img.getDriveFileId());
		InputStreamResource resource = new InputStreamResource(in);
		String mime = driveStorageService.getMimeType(img.getDriveFileId());
		MediaType contentType = mime != null ? MediaType.parseMediaType(mime) : MediaType.IMAGE_JPEG;

		return ResponseEntity.ok().contentType(contentType).body(resource);
	}

	/**
	 * Sube una nueva imagen al proyecto
	 */
	@PostMapping(value = "/{projectId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ProjectImageDTO> addProjectImage(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long projectId, @RequestParam("file") MultipartFile file,
			@RequestParam("type") UserImageType type) throws IOException {

		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));

		Long userId = principal.getId();
		boolean isClient = project.getClient().getId().equals(userId);
		boolean isBidder = project.getSelectedBidder() != null && project.getSelectedBidder().getId().equals(userId);
		if (!isClient && !isBidder) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"No tienes permiso para subir imágenes a este proyecto");
		}

		ProjectImageDTO created = projectImageService.addProjectImage(projectId, file, type);
		return ResponseEntity.status(HttpStatus.CREATED).body(created);
	}

	/**
	 * Reemplaza una imagen existente del proyecto
	 */
	@PutMapping(value = "/{projectId}/{imageId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<ProjectImageDTO> updateProjectImage(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long projectId, @PathVariable Long imageId, @RequestParam("file") MultipartFile file,
			@RequestParam("type") UserImageType type) throws IOException {

		ProjectImageDTO updated = projectImageService.updateProjectImage(projectId, imageId, file, type);
		return ResponseEntity.ok(updated);
	}

	/**
	 * Elimina una imagen del proyecto
	 */
	@DeleteMapping("/{projectId}/{imageId}")
	public ResponseEntity<Void> deleteProjectImage(@AuthenticationPrincipal CustomUserDetails principal,
			@PathVariable Long projectId, @PathVariable Long imageId) throws IOException {

		projectImageService.deleteProjectImage(projectId, imageId);
		return ResponseEntity.noContent().build();
	}
}
