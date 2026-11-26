package com.marketplace.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.ServicesOptions;

@Repository
public interface ServicesOptionsRepository extends JpaRepository<ServicesOptions, Integer> {
	List<ServicesOptions> findByServiceId(Long serviceId);

}
