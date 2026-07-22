package com.employeemanagement.service;

import com.employeemanagement.dto.AuthResponse;
import com.employeemanagement.dto.LoginRequest;
import com.employeemanagement.dto.RegisterRequest;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}
