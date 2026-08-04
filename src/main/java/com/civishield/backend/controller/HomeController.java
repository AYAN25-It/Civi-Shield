package com.civishield.backend.controller;

import com.civishield.backend.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

@RestController
@RequiredArgsConstructor
public class HomeController {

    private final AppProperties appProperties;

    @GetMapping("/")
    public ResponseEntity<Void> home() {
        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(URI.create(appProperties.getFrontendUrl()));
        return new ResponseEntity<>(headers, HttpStatus.FOUND);
    }
}
