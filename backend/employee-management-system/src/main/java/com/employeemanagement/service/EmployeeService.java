package com.employeemanagement.service;

import com.employeemanagement.dto.EmployeeDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface EmployeeService {

    EmployeeDTO createEmployee(EmployeeDTO employeeDTO);

    EmployeeDTO getEmployeeById(Long id);

    Page<EmployeeDTO> getAllEmployees(Pageable pageable);

    Page<EmployeeDTO> getEmployeesByDepartment(Long departmentId, Pageable pageable);

    Page<EmployeeDTO> searchEmployeesByName(String name, Pageable pageable);

    EmployeeDTO updateEmployee(Long id, EmployeeDTO employeeDTO);

    void deleteEmployee(Long id);
}
