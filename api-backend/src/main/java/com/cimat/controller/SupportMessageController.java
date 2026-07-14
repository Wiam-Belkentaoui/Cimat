package com.cimat.controller;

import com.cimat.entity.SupportMessage;
import com.cimat.repository.SupportMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/support-messages")
@CrossOrigin(origins = "*")
public class SupportMessageController {

    @Autowired
    private SupportMessageRepository supportMessageRepository;

    @PostMapping
    public ResponseEntity<SupportMessage> createMessage(@RequestBody SupportMessage message) {
        SupportMessage savedMessage = supportMessageRepository.save(message);
        return ResponseEntity.ok(savedMessage);
    }

    @GetMapping
    public ResponseEntity<List<SupportMessage>> getAllMessages() {
        return ResponseEntity.ok(supportMessageRepository.findAll());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<SupportMessage> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        return supportMessageRepository.findById(id).map(msg -> {
            if (body.containsKey("status")) {
                msg.setStatus(body.get("status"));
            }
            return ResponseEntity.ok(supportMessageRepository.save(msg));
        }).orElse(ResponseEntity.notFound().build());
    }
}
