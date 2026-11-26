package com.marketplace.entity;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.marketplace.entity.enums.UserRole;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users", uniqueConstraints = {
		@UniqueConstraint(name = "uq_users_email_role", columnNames = { "email", "role" }),
		@UniqueConstraint(name = "uq_users_nif_role", columnNames = { "nif", "role" }) })
@NamedQuery(name = "User.findNonDeleted", query = "SELECT u FROM User u WHERE u.deletedAt IS NULL")
@Getter
@Setter
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String username;

	private String name;

	private String surname;

	@Column(unique = true, name = "nif")
	private String nif;

	// PROFESIONAL
	@Column(name = "company_name")
	private String companyName;

	@Column(nullable = false, unique = true)
	private String email;

	@Column(nullable = false)
	private String password;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, columnDefinition = "user_role")
	private UserRole role;

	private Boolean verified = false;

	@Column(name = "phone_number")
	private String phoneNumber;

	private String address;

	@Column(name = "postal_code")
	private String postalCode;

	private String location;

	private String city;

	private String country;

	// PROFESIONAL
	private String description;

	@Column(name = "experience_years")
	private Integer experienceYears;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "subscription_new")
	private Boolean subscriptionNew;

	@Column(name = "deleted_at")
	private LocalDateTime deletedAt;

	@Column(name = "validate")
	private boolean validate;

	@Column(name = "stripe_account_id")
	private String stripeAccountId;

	@JsonIgnore
	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<UserImage> images;

	@JsonIgnore
	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<UserWorkplace> workplaces;

	@JsonIgnore
	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<UserSubscription> subscriptions;

	@JsonIgnore
	@OneToMany(mappedBy = "bidder", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<Review> reviews;

	@PrePersist
	public void prePersist() {
		createdAt = LocalDateTime.now();
	}

	// Method for soft delete
	public void softDelete() {
		this.deletedAt = LocalDateTime.now();
	}

}