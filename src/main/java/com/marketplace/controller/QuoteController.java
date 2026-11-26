package com.marketplace.controller;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.service.QuoteService;

@RestController
@RequestMapping("/quotes")
public class QuoteController {

	private final QuoteService quoteService;

	@Autowired
	public QuoteController(QuoteService quoteService) {
		this.quoteService = quoteService;
	}

	@GetMapping("/commission")
	public BigDecimal getCommissionPercentage() {
		return quoteService.getCommissionPercentage();
	}
}
