package com.cimat.repository;

import com.cimat.entity.Transporter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransporterRepository extends JpaRepository<Transporter, Long> {
    Transporter findByUserId(Long userId);
}
