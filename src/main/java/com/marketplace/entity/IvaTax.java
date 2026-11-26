package com.marketplace.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "iva_taxes", uniqueConstraints = @UniqueConstraint(columnNames = { "country", "tax_rate" }))
@Getter
@Setter
public class IvaTax {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String country;

	@Column(name = "taxes", precision = 5, scale = 2)
	private BigDecimal taxes;

	@Column(columnDefinition = "TEXT")
	private String info;

	@Column(columnDefinition = "TEXT")
	private String link;
}
