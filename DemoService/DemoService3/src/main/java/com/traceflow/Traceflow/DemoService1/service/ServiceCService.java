package com.traceflow.Traceflow.DemoService1.service;


import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.client.RestTemplate;

@Service
@AllArgsConstructor
public class ServiceCService {

    private final RestTemplate restTemplate;


    public String process(@RequestParam(defaultValue = "none") String simulate) {
        String url = "https://jsonplaceholder.typicode.com/posts/1";
        ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
        return response.getBody();
    }

    public String errorProcess(@RequestParam(defaultValue = "none") String simulate) {
        throw new RuntimeException("Issue in Service C");
    }
}
