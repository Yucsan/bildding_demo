package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.IvaTaxDTO;
import com.marketplace.service.IvaTaxService;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@RestController
@RequestMapping("/iva-taxes")
@CrossOrigin
@Getter
@Setter
@AllArgsConstructor

public class IvaTaxController {

	private final IvaTaxService ivaTaxService;

	@GetMapping("/{country}")
	public ResponseEntity<List<IvaTaxDTO>> getTaxesByCountry(@PathVariable String country) {
		return ResponseEntity.ok(ivaTaxService.getTaxesByCountry(country));
	}

}