package com.cimat.controller;

import com.cimat.entity.Dock;
import com.cimat.repository.DockRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/docks")
public class DockController {

    @Autowired
    private DockRepository dockRepository;

    @GetMapping
    public ResponseEntity<List<Dock>> getAllDocks() {
        return ResponseEntity.ok(dockRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Dock> createDock(@RequestBody Dock dock) {
        return ResponseEntity.ok(dockRepository.save(dock));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateDock(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        return dockRepository.findById(id).map(dock -> {
            if (updates.containsKey("isAvailable")) {
                dock.setIsAvailable((Boolean) updates.get("isAvailable"));
            }
            if (updates.containsKey("name")) {
                dock.setName((String) updates.get("name"));
            }
            if (updates.containsKey("capacity")) {
                dock.setCapacity(((Number) updates.get("capacity")).intValue());
            }
            return ResponseEntity.ok(dockRepository.save(dock));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDock(@PathVariable Long id) {
        if (!dockRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        dockRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Dock deleted"));
    }
}
