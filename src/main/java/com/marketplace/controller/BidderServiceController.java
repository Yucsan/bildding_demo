package com.marketplace.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.BidderServiceDTO;
import com.marketplace.dto.CreateBidderServiceDTO;
import com.marketplace.dto.UpdateBidderServiceDTO;
import com.marketplace.service.BidderServiceMService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/bidder-services")
@RequiredArgsConstructor
public class BidderServiceController {
	private final BidderServiceMService bidderServiceMService;

	@GetMapping("/bidder/services")
	public ResponseEntity<List<String>> getBidderServices(Authentication auth) {
		Long bidderId = Long.parseLong(auth.getName());
		return ResponseEntity.ok(bidderServiceMService.getParentServiceNamesByBidder(bidderId));
	}

	@GetMapping("/bidder/{id}/services")
	public ResponseEntity<List<String>> getBidderServices(@PathVariable Long id) {
		return ResponseEntity.ok(bidderServiceMService.getParentServiceNamesByBidder(id));
	}

	@GetMapping("/bidder/sub-services")
	public ResponseEntity<List<BidderServiceDTO>> getBidderSubservices(Authentication auth) {
		Long bidderId = Long.parseLong(auth.getName());
		return ResponseEntity.ok(bidderServiceMService.getBidderSubservices(bidderId));
	}

	@PostMapping("/service")
	public ResponseEntity<List<BidderServiceDTO>> addService(@RequestBody CreateBidderServiceDTO dto,
			Authentication auth) {
		Long bidderId = Long.parseLong(auth.getName());
		List<BidderServiceDTO> created = bidderServiceMService.addBidderService(dto, bidderId);
		return ResponseEntity.ok(created);
	}

	@PutMapping("/update")
	public ResponseEntity<Void> updatePrices(Authentication auth, @RequestBody List<UpdateBidderServiceDTO> updates) {

		Long bidderId = Long.parseLong(auth.getName());
		bidderServiceMService.updatePrices(bidderId, updates);

		return ResponseEntity.noContent().build();
	}

	@DeleteMapping("/{bidderServiceId}")
	public ResponseEntity<Void> deleteBidderService(Authentication auth, @PathVariable Long bidderServiceId) {
		Long bidderId = Long.parseLong(auth.getName());
		bidderServiceMService.deleteBidderService(bidderId, bidderServiceId);
		return ResponseEntity.noContent().build();
	}

}
