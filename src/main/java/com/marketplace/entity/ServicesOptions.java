package com.marketplace.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "services_options", schema = "dbo")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ServicesOptions {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(nullable = false)
	private String text;

	@Column(name = "service_id", nullable = false)
	private Long serviceId;

	@Column(name = "group_number", nullable = false)
	private Integer groupNumber;

	@Column(name = "field_type", nullable = false)
	private String fieldType;

	@Column(name = "title")
	private String title;

	@Column(name = "\"order\"")
	private Integer order;

	@Column(nullable = false)
	private Boolean increment;

	@Column(name = "textoincremento")
	private String textoIncremento;
}
