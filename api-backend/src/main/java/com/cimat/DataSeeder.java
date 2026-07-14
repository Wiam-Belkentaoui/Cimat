package com.cimat;

import com.cimat.entity.*;
import com.cimat.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private TransporterRepository transporterRepository;
    @Autowired private DriverRepository driverRepository;
    @Autowired private TruckRepository truckRepository;
    @Autowired private DockRepository dockRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed docks if none exist
        if (dockRepository.count() == 0) {
            for (int i = 1; i <= 4; i++) {
                Dock dock = new Dock();
                dock.setName("Quai " + (char)('A' + i - 1));
                dock.setCapacity(5);
                dock.setIsAvailable(true);
                dockRepository.save(dock);
            }
            System.out.println("[SEEDER] Created 4 docks.");
        }

        // Seed admin user
        if (!userRepository.findByEmail("admin@cimat.ma").isPresent()) {
            User admin = new User();
            admin.setEmail("admin@cimat.ma");
            admin.setPassword(passwordEncoder.encode("Admin@1234"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            System.out.println("[SEEDER] Created admin user: admin@cimat.ma / Admin@1234");
        }

        // Seed transporter user + profile + driver + truck
        if (!userRepository.findByEmail("transport@express.ma").isPresent()) {
            User tUser = new User();
            tUser.setEmail("transport@express.ma");
            tUser.setPassword(passwordEncoder.encode("Transport@1234"));
            tUser.setRole(Role.TRANSPORTER);
            User savedUser = userRepository.save(tUser);

            Transporter transporter = new Transporter();
            transporter.setUser(savedUser);
            transporter.setName("Transport Express S.A.");
            transporter.setContactEmail("transport@express.ma");
            transporter.setContactPhone("+212 661 234 567");
            Transporter savedTransporter = transporterRepository.save(transporter);

            Driver driver = new Driver();
            driver.setFirstName("Mohamed");
            driver.setLastName("Benhaddou");
            driver.setPhone("+212 661 999 111");
            driver.setTransporter(savedTransporter);
            driverRepository.save(driver);

            Truck truck = new Truck();
            truck.setLicensePlate("1234-A-50");
            truck.setTransporter(savedTransporter);
            truckRepository.save(truck);

            System.out.println("[SEEDER] Created transporter: transport@express.ma / Transport@1234");
        }
    }
}
