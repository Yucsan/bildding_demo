package com.marketplace.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "project_specs")
public class ProjectSpec {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "id_project", nullable = false)
	private Long projectId;

	@ManyToOne
	@JoinColumn(name = "id_project", insertable = false, updatable = false)
	private Project project;

	@ManyToOne
	@JoinColumn(name = "id_option", nullable = false)
	private ProjectSpecsOption option;

}