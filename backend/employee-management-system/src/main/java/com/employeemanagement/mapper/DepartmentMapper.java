package com.employeemanagement.mapper;

import com.employeemanagement.dto.DepartmentDTO;
import com.employeemanagement.entity.Department;
import org.springframework.stereotype.Component;

@Component
public class DepartmentMapper {

    public DepartmentDTO toDTO(Department department) {
        if (department == null) {
            return null;
        }
        DepartmentDTO dto = new DepartmentDTO();
        dto.setId(department.getId());
        dto.setName(department.getName());
        dto.setDescription(department.getDescription());
        dto.setEmployeeCount(department.getEmployees() != null ? department.getEmployees().size() : 0);
        return dto;
    }

    public Department toEntity(DepartmentDTO dto) {
        if (dto == null) {
            return null;
        }
        Department department = new Department();
        department.setId(dto.getId());
        department.setName(dto.getName());
        department.setDescription(dto.getDescription());
        return department;
    }

    public void updateEntityFromDTO(DepartmentDTO dto, Department department) {
        department.setName(dto.getName());
        department.setDescription(dto.getDescription());
    }
}
