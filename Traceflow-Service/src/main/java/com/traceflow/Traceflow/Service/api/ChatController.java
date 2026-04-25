package com.traceflow.Traceflow.Service.api;

import com.traceflow.Traceflow.Service.dto.ChatRequestDTO;
import com.traceflow.Traceflow.Service.dto.ChatResponseDTO;
import com.traceflow.Traceflow.Service.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponseDTO> chat(@RequestBody ChatRequestDTO request) {
        return ResponseEntity.ok(chatService.chat(request));
    }
}
