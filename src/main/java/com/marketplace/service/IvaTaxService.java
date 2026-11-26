package com.marketplace.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.marketplace.dto.IvaTaxDTO;
import com.marketplace.mapper.IvaTaxMapper;
import com.marketplace.repository.IvaTaxRepository;

@Service
public class IvaTaxService {

	private final IvaTaxRepository ivaTaxRepository;
	private final IvaTaxMapper ivaTaxMapper;

	public IvaTaxService(IvaTaxRepository ivaTaxRepository, IvaTaxMapper ivaTaxMapper) {
		this.ivaTaxRepository = ivaTaxRepository;
		this.ivaTaxMapper = ivaTaxMapper;
	}

	public List<IvaTaxDTO> getTaxesByCountry(String countryCode) {
		return ivaTaxMapper.toDtoList(ivaTaxRepository.findByCountryIgnoreCase(countryCode));
	}
}