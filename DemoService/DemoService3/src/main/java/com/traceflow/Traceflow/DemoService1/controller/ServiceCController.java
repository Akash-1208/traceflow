package com.traceflow.Traceflow.DemoService1.controller;


import com.traceflow.Traceflow.DemoService1.service.ServiceCService;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/service-c")
@AllArgsConstructor
public class ServiceCController {

    private final RestTemplate restTemplate;

    private final ServiceCService serviceCService;

    @GetMapping("/process")
    public String process(@RequestParam(defaultValue = "none") String simulate) {
        return serviceCService.process(simulate);
    }
    @GetMapping("/errorProcess")
    public String errorProcess(@RequestParam(defaultValue = "none") String simulate) {
        return serviceCService.errorProcess(simulate);
    }

}
