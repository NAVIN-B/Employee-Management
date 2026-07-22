package com.employeemanagement.controller;

import com.employeemanagement.dto.SalaryDTO;
import com.employeemanagement.response.ApiResponse;
import com.employeemanagement.service.SalaryService;
import com.employeemanagement.util.AppConstants;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/salaries")
public class SalaryController {

    private final SalaryService salaryService;

    public SalaryController(SalaryService salaryService) {
        this.salaryService = salaryService;
    }

    @PostMapping
    public ApiResponse<SalaryDTO> createSalary(@Valid @RequestBody SalaryDTO salaryDTO) {
        SalaryDTO created = salaryService.createSalary(salaryDTO);
        return ApiResponse.success(AppConstants.SALARY_CREATED, created);
    }

    @GetMapping("/{id}")
    public ApiResponse<SalaryDTO> getSalaryById(@PathVariable Long id) {
        SalaryDTO salary = salaryService.getSalaryById(id);
        return ApiResponse.success(AppConstants.SALARY_FETCHED, salary);
    }

    @GetMapping("/employee/{employeeId}")
    public ApiResponse<List<SalaryDTO>> getSalariesByEmployee(@PathVariable Long employeeId) {
        List<SalaryDTO> salaries = salaryService.getSalariesByEmployee(employeeId);
        return ApiResponse.success(AppConstants.SALARY_FETCHED, salaries);
    }

    @PutMapping("/{id}")
    public ApiResponse<SalaryDTO> updateSalary(@PathVariable Long id,
                                                 @Valid @RequestBody SalaryDTO salaryDTO) {
        SalaryDTO updated = salaryService.updateSalary(id, salaryDTO);
        return ApiResponse.success(AppConstants.SALARY_UPDATED, updated);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<Void> deleteSalary(@PathVariable Long id) {
        salaryService.deleteSalary(id);
        return ApiResponse.success(AppConstants.SALARY_DELETED, null);
    }
}
