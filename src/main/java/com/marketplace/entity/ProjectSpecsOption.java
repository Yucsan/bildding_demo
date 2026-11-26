package com.marketplace.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "project_specs_options")
public class ProjectSpecsOption {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long idOption;

	@Column(nullable = false)
	private String text;

	@Column(name = "display_order", nullable = false)
	private Integer displayOrder;

	@Column(name = "option_group", nullable = false)
	private Integer optionGroup;

	@Column
	private String groupLabel;
}
