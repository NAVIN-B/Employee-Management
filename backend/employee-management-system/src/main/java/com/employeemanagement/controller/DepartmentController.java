package com.employeemanagement.controller;

import com.employeemanagement.dto.DepartmentDTO;
import com.employeemanagement.response.ApiResponse;
import com.employeemanagement.service.DepartmentService;
import com.employeemanagement.util.AppConstants;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @PostMapping
    public ApiResponse<DepartmentDTO> createDepartment(@Valid @RequestBody DepartmentDTO departmentDTO) {
        DepartmentDTO created = departmentService.createDepartment(departmentDTO);
        return ApiResponse.success(AppConstants.DEPARTMENT_CREATED, created);
    }

    @GetMapping("/{id}")
    public ApiResponse<DepartmentDTO> getDepartmentById(@PathVariable Long id) {
        DepartmentDTO department = departmentService.getDepartmentById(id);
        return ApiResponse.success(AppConstants.DEPARTMENT_FETCHED, department);
    }

    @GetMapping
    public ApiResponse<List<DepartmentDTO>> getAllDepartments() {
        List<DepartmentDTO> departments = departmentService.getAllDepartments();
        return ApiResponse.success(AppConstants.DEPARTMENT_FETCHED, departments);
    }

    @PutMapping("/{id}")
    public ApiResponse<DepartmentDTO> updateDepartment(@PathVariable Long id,
                                                         @Valid @RequestBody DepartmentDTO departmentDTO) {
        DepartmentDTO updated = departmentService.updateDepartment(id, departmentDTO);
        return ApiResponse.success(AppConstants.DEPARTMENT_UPDATED, updated);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<Void> deleteDepartment(@PathVariable Long id) {
        departmentService.deleteDepartment(id);
        return ApiResponse.success(AppConstants.DEPARTMENT_DELETED, null);
    }
}
