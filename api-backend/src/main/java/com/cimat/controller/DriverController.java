package com.cimat.controller;

import com.cimat.entity.Driver;
import com.cimat.entity.Transporter;
import com.cimat.repository.DriverRepository;
import com.cimat.repository.TransporterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private TransporterRepository transporterRepository;

    @GetMapping
    public ResponseEntity<List<Driver>> getAllDrivers() {
        return ResponseEntity.ok(driverRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createDriver(@RequestBody Map<String, Object> request) {
        Long transporterId = ((Number) request.get("transporterId")).longValue();
        Transporter transporter = transporterRepository.findById(transporterId).orElse(null);
        if (transporter == null) {
            return ResponseEntity.badRequest().body("Transporter not found");
        }
        Driver driver = new Driver();
        driver.setFirstName((String) request.get("firstName"));
        driver.setLastName((String) request.get("lastName"));
        driver.setPhone((String) request.get("phone"));
        driver.setTransporter(transporter);
        return ResponseEntity.ok(driverRepository.save(driver));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDriver(@PathVariable Long id) {
        if (!driverRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        driverRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Driver deleted"));
    }
}
