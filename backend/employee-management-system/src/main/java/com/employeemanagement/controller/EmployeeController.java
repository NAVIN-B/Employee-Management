package com.employeemanagement.controller;

import com.employeemanagement.dto.EmployeeDTO;
import com.employeemanagement.response.ApiResponse;
import com.employeemanagement.service.EmployeeService;
import com.employeemanagement.util.AppConstants;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @PostMapping
    public ApiResponse<EmployeeDTO> createEmployee(@Valid @RequestBody EmployeeDTO employeeDTO) {
        EmployeeDTO created = employeeService.createEmployee(employeeDTO);
        return ApiResponse.success(AppConstants.EMPLOYEE_CREATED, created);
    }

    @GetMapping("/{id}")
    public ApiResponse<EmployeeDTO> getEmployeeById(@PathVariable Long id) {
        EmployeeDTO employee = employeeService.getEmployeeById(id);
        return ApiResponse.success(AppConstants.EMPLOYEE_FETCHED, employee);
    }

    @GetMapping
    public ApiResponse<Page<EmployeeDTO>> getAllEmployees(
            @RequestParam(defaultValue = AppConstants.DEFAULT_PAGE_NUMBER) int page,
            @RequestParam(defaultValue = AppConstants.DEFAULT_PAGE_SIZE) int size,
            @RequestParam(defaultValue = AppConstants.DEFAULT_SORT_BY) String sortBy,
            @RequestParam(defaultValue = AppConstants.DEFAULT_SORT_DIRECTION) String direction) {

        Sort sort = direction.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<EmployeeDTO> employees = employeeService.getAllEmployees(pageable);
        return ApiResponse.success(AppConstants.EMPLOYEE_FETCHED, employees);
    }

    @GetMapping("/department/{departmentId}")
    public ApiResponse<Page<EmployeeDTO>> getEmployeesByDepartment(
            @PathVariable Long departmentId,
            @RequestParam(defaultValue = AppConstants.DEFAULT_PAGE_NUMBER) int page,
            @RequestParam(defaultValue = AppConstants.DEFAULT_PAGE_SIZE) int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<EmployeeDTO> employees = employeeService.getEmployeesByDepartment(departmentId, pageable);
        return ApiResponse.success(AppConstants.EMPLOYEE_FETCHED, employees);
    }

    @GetMapping("/search")
    public ApiResponse<Page<EmployeeDTO>> searchEmployees(
            @RequestParam String name,
            @RequestParam(defaultValue = AppConstants.DEFAULT_PAGE_NUMBER) int page,
            @RequestParam(defaultValue = AppConstants.DEFAULT_PAGE_SIZE) int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<EmployeeDTO> employees = employeeService.searchEmployeesByName(name, pageable);
        return ApiResponse.success(AppConstants.EMPLOYEE_FETCHED, employees);
    }

    @PutMapping("/{id}")
    public ApiResponse<EmployeeDTO> updateEmployee(@PathVariable Long id,
                                                     @Valid @RequestBody EmployeeDTO employeeDTO) {
        EmployeeDTO updated = employeeService.updateEmployee(id, employeeDTO);
        return ApiResponse.success(AppConstants.EMPLOYEE_UPDATED, updated);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<Void> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ApiResponse.success(AppConstants.EMPLOYEE_DELETED, null);
    }
}
