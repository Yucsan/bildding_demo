package com.marketplace.service;

import java.io.IOException;
import java.util.List;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.google.api.services.drive.model.File;
import com.marketplace.dto.ProjectImageDTO;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectImage;
import com.marketplace.entity.enums.UserImageType;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.ProjectImageRepository;
import com.marketplace.repository.ProjectRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProjectImageService {
	private final ProjectRepository projectRepository;
	private final ProjectImageRepository projectImageRepository;
	private final DriveStorageService driveStorageService;

	public ProjectImageDTO addProjectImage(Long projectId, MultipartFile file, UserImageType type) throws IOException {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new UsernameNotFoundException("Proyecto no encontrado"));

		// Sube a Drive
		File uploaded = driveStorageService.uploadFile(file.getInputStream(), file.getOriginalFilename(),
				file.getContentType());

		String viewUrl = "https://drive.google.com/uc?export=view&id=" + uploaded.getId();

		// Guarda en BD
		ProjectImage img = new ProjectImage();
		img.setProject(project);
		img.setDriveFileId(uploaded.getId());
		img.setImageUrl(viewUrl);
		img.setImageType(type);

		projectImageRepository.save(img);

		return new ProjectImageDTO(img.getId(), img.getImageUrl(), type);
	}

	public List<ProjectImageDTO> getProjectImages(Long projectId) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new UsernameNotFoundException("Proyecto no encontrado"));

		return project.getImages().stream()
				.map(img -> new ProjectImageDTO(img.getId(), img.getImageUrl(), img.getImageType())).toList();
	}

	public ProjectImageDTO updateProjectImage(Long projectId, Long imageId, MultipartFile file, UserImageType type)
			throws IOException {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new UsernameNotFoundException("Proyecto no encontrado"));

		ProjectImage existing = projectImageRepository.findById(imageId)
				.orElseThrow(() -> new BusinessException("Imagen de proyecto no encontrada"));

		if (!existing.getProject().getId().equals(project.getId())) {
			throw new BusinessException("La imagen no pertenece a este proyecto");
		}

		// Elimina de Drive si ya existía
		driveStorageService.deleteFile(existing.getDriveFileId());

		// Sube la nueva
		File uploaded = driveStorageService.uploadFile(file.getInputStream(), file.getOriginalFilename(),
				file.getContentType());
		String viewUrl = "https://drive.google.com/uc?export=view&id=" + uploaded.getId();

		existing.setDriveFileId(uploaded.getId());
		existing.setImageUrl(viewUrl);
		existing.setImageType(type);

		projectImageRepository.save(existing);

		return new ProjectImageDTO(existing.getId(), existing.getImageUrl(), existing.getImageType());
	}

	public void deleteProjectImage(Long projectId, Long imageId) throws IOException {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new UsernameNotFoundException("Proyecto no encontrado"));

		ProjectImage img = projectImageRepository.findById(imageId)
				.orElseThrow(() -> new BusinessException("Imagen de proyecto no encontrada"));

		if (!img.getProject().getId().equals(project.getId())) {
			throw new BusinessException("Sin permiso para eliminar esta imagen");
		}

		// Borra de Drive y de la BD
		driveStorageService.deleteFile(img.getDriveFileId());
		projectImageRepository.delete(img);
	}
}
