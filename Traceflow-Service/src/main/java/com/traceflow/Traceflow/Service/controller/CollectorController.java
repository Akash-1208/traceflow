package com.traceflow.Traceflow.Service.controller;


import com.traceflow.Traceflow.Service.service.CollectorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping
public class CollectorController {

    @Autowired
    CollectorService collectorService;

    @PostMapping(value = "/v1/traces", consumes = "application/x-protobuf")
    public ResponseEntity<Void> spanCollector(@RequestBody byte[] rawBytes){
        collectorService.storeSpans(rawBytes);
        return ResponseEntity.ok().build();
    }

}
