package com.cimat.controller;

import com.cimat.entity.Appointment;
import com.cimat.entity.AppointmentStatus;
import com.cimat.entity.Dock;
import com.cimat.entity.Driver;
import com.cimat.entity.Transporter;
import com.cimat.entity.Truck;
import com.cimat.repository.AppointmentRepository;
import com.cimat.repository.DockRepository;
import com.cimat.repository.DriverRepository;
import com.cimat.repository.TransporterRepository;
import com.cimat.repository.TruckRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private TransporterRepository transporterRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private TruckRepository truckRepository;

    @Autowired
    private DockRepository dockRepository;

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        return ResponseEntity.ok(appointmentRepository.findAll());
    }

    @PostMapping("/ai-book")
    public ResponseEntity<?> aiBookSlot(@RequestBody Map<String, String> request) {
        try {
            // Simplified logic for AI booking. In real world, extract IDs or names from request
            Transporter transporter = transporterRepository.findAll().stream().findFirst().orElse(null);
            Driver driver = driverRepository.findAll().stream().findFirst().orElse(null);
            Truck truck = truckRepository.findAll().stream().findFirst().orElse(null);
            Dock dock = dockRepository.findAll().stream().findFirst().orElse(null);

            if (transporter == null || driver == null || truck == null || dock == null) {
                return ResponseEntity.badRequest().body("Missing required entities in database to create an appointment.");
            }

            Appointment appointment = new Appointment();
            appointment.setTransporter(transporter);
            appointment.setDriver(driver);
            appointment.setTruck(truck);
            appointment.setDock(dock);
            appointment.setScheduledTime(LocalDateTime.now().plusDays(1)); // Schedule for tomorrow
            appointment.setStatus(AppointmentStatus.PENDING);
            appointment.setQrCode("AI_GENERATED_QR_MOCK_" + System.currentTimeMillis());

            Appointment saved = appointmentRepository.save(appointment);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Appointment>> getPendingAppointments() {
        return ResponseEntity.ok(appointmentRepository.findAll().stream()
                .filter(a -> a.getStatus() == AppointmentStatus.PENDING)
                .toList());
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<?> acceptAppointment(@PathVariable Long id) {
        return appointmentRepository.findById(id).map(appointment -> {
            // Using CONFIRMED as ACCEPTED might not exist in AppointmentStatus enum
            appointment.setStatus(AppointmentStatus.CONFIRMED); 
            appointmentRepository.save(appointment);
            return ResponseEntity.ok(appointment);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/annual")
    public ResponseEntity<?> createAnnualAppointment(@RequestBody Map<String, String> request) {
        try {
            Transporter transporter = transporterRepository.findAll().stream().findFirst().orElse(null);
            Driver driver = driverRepository.findAll().stream().findFirst().orElse(null);
            Truck truck = truckRepository.findAll().stream().findFirst().orElse(null);
            Dock dock = dockRepository.findAll().stream().findFirst().orElse(null);

            if (transporter == null || driver == null || truck == null || dock == null) {
                return ResponseEntity.badRequest().body("Missing required entities in database.");
            }

            Appointment appointment = new Appointment();
            appointment.setTransporter(transporter);
            appointment.setDriver(driver);
            appointment.setTruck(truck);
            appointment.setDock(dock);
            appointment.setScheduledTime(LocalDateTime.now().plusMonths(1));
            appointment.setStatus(AppointmentStatus.CONFIRMED); 
            appointment.setQrCode("ANNUAL_CONTRACT_" + System.currentTimeMillis());

            Appointment saved = appointmentRepository.save(appointment);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }
}
