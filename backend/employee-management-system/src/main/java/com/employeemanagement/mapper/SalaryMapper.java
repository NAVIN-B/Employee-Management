package com.employeemanagement.mapper;

import com.employeemanagement.dto.SalaryDTO;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.entity.Salary;
import org.springframework.stereotype.Component;

@Component
public class SalaryMapper {

    public SalaryDTO toDTO(Salary salary) {
        if (salary == null) {
            return null;
        }
        SalaryDTO dto = new SalaryDTO();
        dto.setId(salary.getId());
        dto.setBasicSalary(salary.getBasicSalary());
        dto.setAllowances(salary.getAllowances());
        dto.setDeductions(salary.getDeductions());
        dto.setNetSalary(salary.getNetSalary());
        dto.setPayPeriod(salary.getPayPeriod());

        if (salary.getEmployee() != null) {
            dto.setEmployeeId(salary.getEmployee().getId());
            dto.setEmployeeName(salary.getEmployee().getFirstName() + " " + salary.getEmployee().getLastName());
        }

        return dto;
    }

    public Salary toEntity(SalaryDTO dto, Employee employee) {
        if (dto == null) {
            return null;
        }
        Salary salary = new Salary();
        salary.setId(dto.getId());
        salary.setBasicSalary(dto.getBasicSalary());
        salary.setAllowances(dto.getAllowances());
        salary.setDeductions(dto.getDeductions());
        salary.setPayPeriod(dto.getPayPeriod());
        salary.setEmployee(employee);
        salary.calculateNetSalary();
        return salary;
    }

    public void updateEntityFromDTO(SalaryDTO dto, Salary salary, Employee employee) {
        salary.setBasicSalary(dto.getBasicSalary());
        salary.setAllowances(dto.getAllowances());
        salary.setDeductions(dto.getDeductions());
        salary.setPayPeriod(dto.getPayPeriod());
        salary.setEmployee(employee);
        salary.calculateNetSalary();
    }
}
