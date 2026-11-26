package com.marketplace.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ReactController {

	@GetMapping({ "/", "/{path:^(?!api).*$}" })
	public String index() {
		return "forward:/index.html";
	}
}