package com.traceflow.Traceflow.DemoService1.controller;


import com.traceflow.Traceflow.DemoService1.service.ServiceBService;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/service-b")
@AllArgsConstructor
public class ServiceBController {

    private final RestTemplate restTemplate;

    private final ServiceBService serviceBService;

    @GetMapping("/process")
    public String callServiceC(@RequestParam(defaultValue = "none") String simulate) {
        return serviceBService.callServiceC(simulate);
    }
    @GetMapping("/errorProcess")
    public String callServiceBError(@RequestParam(defaultValue = "none") String simulate) {
        return serviceBService.callServiceCError(simulate);
    }
}
