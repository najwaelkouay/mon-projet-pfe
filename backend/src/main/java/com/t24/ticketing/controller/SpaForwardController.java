package com.t24.ticketing.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

	@GetMapping({"/", "/login", "/agence/**", "/support/**", "/admin/**"})
	public String forwardToIndex() {
		return "forward:/index.html";
	}
}