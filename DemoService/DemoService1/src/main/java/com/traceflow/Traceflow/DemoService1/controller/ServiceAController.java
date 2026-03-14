package com.traceflow.Traceflow.DemoService1.controller;


import com.traceflow.Traceflow.DemoService1.service.ServiceAService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/service-a")
@AllArgsConstructor
public class ServiceAController {

    private final RestTemplate restTemplate;

    private final ServiceAService serviceAService;

    @GetMapping("/process")
    public String callServiceB(@RequestParam(defaultValue = "none") String simulate) {
        return serviceAService.callServiceB(simulate);
    }
    @GetMapping("/errorProcess")
    public String callServiceBError(@RequestParam(defaultValue = "none") String simulate) {
        return serviceAService.callServiceBError(simulate);
    }
}
