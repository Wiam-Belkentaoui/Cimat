package com.cimat.dto;

import com.cimat.entity.Role;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {
    private String email;
    private String password;
    private Role role;
    
    // Transporter specific
    private String transporterName;
    private String contactPhone;
}
