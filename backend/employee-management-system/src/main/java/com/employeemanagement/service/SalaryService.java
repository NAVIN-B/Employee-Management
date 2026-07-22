package com.employeemanagement.service;

import com.employeemanagement.dto.SalaryDTO;

import java.util.List;

public interface SalaryService {

    SalaryDTO createSalary(SalaryDTO salaryDTO);

    SalaryDTO getSalaryById(Long id);

    List<SalaryDTO> getSalariesByEmployee(Long employeeId);

    SalaryDTO updateSalary(Long id, SalaryDTO salaryDTO);

    void deleteSalary(Long id);
}
