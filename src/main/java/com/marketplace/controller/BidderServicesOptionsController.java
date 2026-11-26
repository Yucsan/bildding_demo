package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.BidderServicesOptionsDTO;
import com.marketplace.service.BidderServicesOptionsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/bidder-service-options")
@RequiredArgsConstructor
public class BidderServicesOptionsController {
	private final BidderServicesOptionsService bidderServicesOptionsService;

	/** GET */
	@GetMapping("/by-bidder")
	public ResponseEntity<List<BidderServicesOptionsDTO>> getAllOptionsForBidder(Authentication auth) {
		Long id = Long.parseLong(auth.getName());

		List<BidderServicesOptionsDTO> list = bidderServicesOptionsService.getByBidder(id);

		return ResponseEntity.ok(list);
	}

	/** upsert masivo */
	@PutMapping("/upsert")
	public ResponseEntity<Void> upsert(@RequestBody List<BidderServicesOptionsDTO> dtos, Authentication auth) {
		bidderServicesOptionsService.upsertPrices(dtos);
		return ResponseEntity.noContent().build();
	}

}
