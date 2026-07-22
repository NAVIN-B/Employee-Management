package com.employeemanagement.mapper;

import com.employeemanagement.dto.EmployeeDTO;
import com.employeemanagement.entity.Address;
import com.employeemanagement.entity.Department;
import com.employeemanagement.entity.Employee;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    public EmployeeDTO toDTO(Employee employee) {
        if (employee == null) {
            return null;
        }
        EmployeeDTO dto = new EmployeeDTO();
        dto.setId(employee.getId());
        dto.setFirstName(employee.getFirstName());
        dto.setLastName(employee.getLastName());
        dto.setEmail(employee.getEmail());
        dto.setPhoneNumber(employee.getPhoneNumber());
        dto.setGender(employee.getGender());
        dto.setDateOfBirth(employee.getDateOfBirth());
        dto.setDateOfJoining(employee.getDateOfJoining());
        dto.setStatus(employee.getStatus());
        dto.setDesignation(employee.getDesignation());
        dto.setCreatedAt(employee.getCreatedAt());
        dto.setUpdatedAt(employee.getUpdatedAt());

        if (employee.getAddress() != null) {
            EmployeeDTO.AddressDTO addressDTO = new EmployeeDTO.AddressDTO();
            addressDTO.setStreet(employee.getAddress().getStreet());
            addressDTO.setCity(employee.getAddress().getCity());
            addressDTO.setState(employee.getAddress().getState());
            addressDTO.setPostalCode(employee.getAddress().getPostalCode());
            addressDTO.setCountry(employee.getAddress().getCountry());
            dto.setAddress(addressDTO);
        }

        if (employee.getDepartment() != null) {
            dto.setDepartmentId(employee.getDepartment().getId());
            dto.setDepartmentName(employee.getDepartment().getName());
        }

        return dto;
    }

    public Employee toEntity(EmployeeDTO dto, Department department) {
        if (dto == null) {
            return null;
        }
        Employee employee = new Employee();
        employee.setId(dto.getId());
        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setEmail(dto.getEmail());
        employee.setPhoneNumber(dto.getPhoneNumber());
        employee.setGender(dto.getGender());
        employee.setDateOfBirth(dto.getDateOfBirth());
        employee.setDateOfJoining(dto.getDateOfJoining());
        employee.setStatus(dto.getStatus());
        employee.setDesignation(dto.getDesignation());
        employee.setDepartment(department);

        if (dto.getAddress() != null) {
            Address address = new Address(
                    dto.getAddress().getStreet(),
                    dto.getAddress().getCity(),
                    dto.getAddress().getState(),
                    dto.getAddress().getPostalCode(),
                    dto.getAddress().getCountry()
            );
            employee.setAddress(address);
        }

        return employee;
    }

    public void updateEntityFromDTO(EmployeeDTO dto, Employee employee, Department department) {
        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setEmail(dto.getEmail());
        employee.setPhoneNumber(dto.getPhoneNumber());
        employee.setGender(dto.getGender());
        employee.setDateOfBirth(dto.getDateOfBirth());
        employee.setDateOfJoining(dto.getDateOfJoining());
        if (dto.getStatus() != null) {
            employee.setStatus(dto.getStatus());
        }
        employee.setDesignation(dto.getDesignation());
        employee.setDepartment(department);

        if (dto.getAddress() != null) {
            Address address = new Address(
                    dto.getAddress().getStreet(),
                    dto.getAddress().getCity(),
                    dto.getAddress().getState(),
                    dto.getAddress().getPostalCode(),
                    dto.getAddress().getCountry()
            );
            employee.setAddress(address);
        }
    }
}
