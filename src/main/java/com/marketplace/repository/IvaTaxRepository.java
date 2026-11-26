package com.marketplace.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.marketplace.entity.IvaTax;

public interface IvaTaxRepository extends JpaRepository<IvaTax, Long> {
	List<IvaTax> findByCountryIgnoreCase(String country);
}
