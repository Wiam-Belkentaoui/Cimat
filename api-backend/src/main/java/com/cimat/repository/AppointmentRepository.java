package com.cimat.repository;

import com.cimat.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByTransporterId(Long transporterId);
    List<Appointment> findByDockIdAndScheduledTimeBetween(Long dockId, LocalDateTime start, LocalDateTime end);
}
