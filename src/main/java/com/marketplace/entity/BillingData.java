package com.marketplace.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "billing_data")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BillingData {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_bidder")
	private Long idBidder;

	@Column(name = "bank_details", nullable = false, length = 34)
	private String bankDetails;

	@Column(name = "swift_bic", nullable = false, length = 11)
	private String swiftBic;

	@Column(name = "country", nullable = false)
	private String country = "España";

	@Column(name = "owner", nullable = false, length = 255)
	private String owner;

	@OneToOne
	@JoinColumn(name = "id_bidder", referencedColumnName = "id", insertable = false, updatable = false)
	private User user;
}
