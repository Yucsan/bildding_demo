package com.marketplace.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.BidderDTO;
import com.marketplace.dto.ChangeEmailRequestDTO;
import com.marketplace.dto.ChangePasswordRequestDTO;
import com.marketplace.dto.UserDTO;
import com.marketplace.dto.request.SearchBiddersRequestDTO;
import com.marketplace.service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {
	private final UserService userService;

	@Value("${bidders.pagination.page-size}")
	private int defaultPageSize;

	@Value("${bidders.top-bidders.limit}")
	private int topBiddersLimit;

	/*
	 * @GetMapping("/bidders") public ResponseEntity<Page<BidderDTO>>
	 * getBiddersSummary(@RequestParam(defaultValue = "0") int page,
	 * 
	 * @RequestParam(defaultValue = "rating") String sortBy) { Pageable pageable =
	 * PageRequest.of(page, defaultPageSize); Page<BidderDTO> biddersPage =
	 * userService.getBidders(pageable, sortBy); return
	 * ResponseEntity.ok(biddersPage); }
	 * 
	 */

	@PostMapping("/bidders")
	public ResponseEntity<Page<BidderDTO>> searchBiddersByCityAndServices(@RequestBody SearchBiddersRequestDTO request,
			@RequestParam(defaultValue = "average_ranking") String sortBy, @RequestParam(defaultValue = "0") int page,
			@RequestParam(required = false) BigDecimal minRating) {

		Page<BidderDTO> result = userService.findBiddersWithCalculatedQuote(request.getCity(), request.getServices(),
				sortBy, page, defaultPageSize, minRating);

		return ResponseEntity.ok(result);
	}

	/*
	 * public ResponseEntity<Page<BidderDTO>>
	 * getBiddersSummary(@RequestParam(required = false) String city,
	 * 
	 * @RequestParam(required = false, defaultValue = "0") Double minRating,
	 * 
	 * @RequestParam(required = false, defaultValue = "rating") String sortBy,
	 * 
	 * @RequestParam(defaultValue = "0") int page, @RequestParam(required = false)
	 * Integer size) {
	 * 
	 * int pageSize = (size != null) ? size : defaultPageSize; Pageable pageable =
	 * PageRequest.of(page, pageSize);
	 * 
	 * Page<BidderDTO> bidders = userService.getFilteredBidders(city, minRating,
	 * sortBy, pageable); return ResponseEntity.ok(bidders); }
	 */

	@GetMapping("/bidders/top")
	public List<BidderDTO> getTopBidders(@RequestParam String city) {
		return userService.getTopBiddersByCity(city, topBiddersLimit);
	}

	@GetMapping("/all")
	public ResponseEntity<List<UserDTO>> getAllUsers() {
		return ResponseEntity.ok(userService.getUsers());
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getUserById(@PathVariable Long id) {
		return ResponseEntity.ok(userService.getUserById(id));
	}

	@GetMapping("/get/clients")
	public ResponseEntity<?> getUserClients() {
		return ResponseEntity.ok(userService.getUserClients());
	}

	@GetMapping("/get/bidders")
	public ResponseEntity<?> getUserBidders() {
		return ResponseEntity.ok(userService.getUserBidders());
	}

	@GetMapping("/me")
	public ResponseEntity<Object> getCurrentUser(Authentication authentication) {
		Long id = Long.parseLong(authentication.getName());
		return ResponseEntity.ok(userService.getUserById(id));
	}

	@GetMapping("/{id}")
	public ResponseEntity<Object> getCurrentBidder(@PathVariable Long id) {
		return ResponseEntity.ok(userService.getUserById(id));
	}

	@GetMapping("/public/bidders/{id}")
	public ResponseEntity<UserDTO> getPublicBidder(@PathVariable Long id) {
		return ResponseEntity.ok(userService.getUserById(id));
	}

	@PostMapping("/register")
	public ResponseEntity<Map<String, Object>> createUser(@RequestBody UserDTO userdto) {
		Map<String, Object> response = userService.registerUser(userdto);
		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@PutMapping("/me/edit")
	public ResponseEntity<?> updateUser(Authentication authentication, @RequestBody UserDTO updatedUser) {
		Long userId = Long.parseLong(authentication.getName());
		return ResponseEntity.ok(userService.updateUser(userId, updatedUser));
	}

	// Actualiza bidders
	@PutMapping("/me/edit/bidder")
	public ResponseEntity<BidderDTO> updateBidder(Authentication authentication, @RequestBody BidderDTO updatedBidder) {

		Long bidderId = Long.parseLong(authentication.getName());
		return ResponseEntity.ok(userService.updateBidder(bidderId, updatedBidder));
	}

	@PutMapping("/password")
	public ResponseEntity<Void> changePassword(Authentication authentication,
			@RequestBody ChangePasswordRequestDTO req) {
		Long userId = Long.parseLong(authentication.getName());
		userService.changePasswordById(userId, req);
		return ResponseEntity.ok().build();
	}

	@PutMapping("/email")
	public ResponseEntity<Void> changeEmail(Authentication authentication, @RequestBody ChangeEmailRequestDTO req) {
		Long userId = Long.parseLong(authentication.getName());
		userService.changeEmailById(userId, req);
		return ResponseEntity.ok().build();
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<?> deleteUser(@PathVariable Long id) {
		userService.deleteUser(id);
		return ResponseEntity.ok("Usuario eliminado");
	}
}