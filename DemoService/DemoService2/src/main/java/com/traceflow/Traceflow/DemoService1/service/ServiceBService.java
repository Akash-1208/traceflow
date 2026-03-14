package com.traceflow.Traceflow.DemoService1.service;


import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.client.RestTemplate;

@Service
@AllArgsConstructor
public class ServiceBService {

    private final RestTemplate restTemplate;


    public String callServiceC(@RequestParam(defaultValue = "none") String simulate) {
        String url = "http://localhost:8083/service-c/process?simulate="+simulate;
        // getForEntity returns a ResponseEntity object with the body as a String
        ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

        System.out.println("Status code: " + response.getStatusCode());
        return response.getBody();
    }

    public String callServiceCError(@RequestParam(defaultValue = "none") String simulate) {
        String url = "http://localhost:8083/service-c/errorProcess?simulate="+simulate;
        // getForEntity returns a ResponseEntity object with the body as a String
        ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

        System.out.println("Status code: " + response.getStatusCode());
        return response.getBody();
    }

}
