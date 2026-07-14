package com.cimat.controller;

import com.cimat.dto.JwtAuthenticationResponse;
import com.cimat.dto.LoginRequest;
import com.cimat.dto.RegisterRequest;
import com.cimat.entity.Role;
import com.cimat.entity.Transporter;
import com.cimat.entity.User;
import com.cimat.repository.TransporterRepository;
import com.cimat.repository.UserRepository;
import com.cimat.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private TransporterRepository transporterRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        return ResponseEntity.ok(new JwtAuthenticationResponse(jwt));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest signUpRequest) {
        if (userRepository.findByEmail(signUpRequest.getEmail()).isPresent()) {
            return new ResponseEntity<>("Email is already taken!", HttpStatus.BAD_REQUEST);
        }

        User user = new User();
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(passwordEncoder.encode(signUpRequest.getPassword()));
        user.setRole(signUpRequest.getRole() != null ? signUpRequest.getRole() : Role.TRANSPORTER);

        User result = userRepository.save(user);
        
        // If it's a transporter, create the transporter profile
        if (user.getRole() == Role.TRANSPORTER) {
            Transporter transporter = new Transporter();
            transporter.setUser(result);
            transporter.setName(signUpRequest.getTransporterName() != null ? signUpRequest.getTransporterName() : "Transporter_" + result.getId());
            transporter.setContactPhone(signUpRequest.getContactPhone());
            transporter.setContactEmail(result.getEmail());
            transporterRepository.save(transporter);
        }

        return new ResponseEntity<>("User registered successfully", HttpStatus.CREATED);
    }
}
