package com.marketplace.entity;

import java.time.LocalDateTime;

import com.marketplace.entity.enums.UserImageType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "project_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectImage {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "project_id", nullable = false)
	private Project project;

	@Column(name = "image_url", nullable = false)
	private String imageUrl;

	@Column(name = "drive_file_id", nullable = false)
	private String driveFileId;

	@Column(name = "uploaded_at")
	private LocalDateTime uploadedAt;

	@Enumerated(EnumType.STRING)
	@Column(name = "image_type", nullable = false)
	private UserImageType imageType;

	@PrePersist
	public void prePersist() {
		uploadedAt = LocalDateTime.now();
	}

}
