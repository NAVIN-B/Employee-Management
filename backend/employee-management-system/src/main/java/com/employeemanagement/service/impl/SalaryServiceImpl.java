package com.employeemanagement.service.impl;

import com.employeemanagement.dto.SalaryDTO;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.entity.Salary;
import com.employeemanagement.exception.EmployeeNotFoundException;
import com.employeemanagement.mapper.SalaryMapper;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.SalaryRepository;
import com.employeemanagement.service.SalaryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
public class SalaryServiceImpl implements SalaryService {

    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;
    private final SalaryMapper salaryMapper;

    public SalaryServiceImpl(SalaryRepository salaryRepository,
                              EmployeeRepository employeeRepository,
                              SalaryMapper salaryMapper) {
        this.salaryRepository = salaryRepository;
        this.employeeRepository = employeeRepository;
        this.salaryMapper = salaryMapper;
    }

    @Override
    @Transactional
    public SalaryDTO createSalary(SalaryDTO salaryDTO) {
        Employee employee = employeeRepository.findById(salaryDTO.getEmployeeId())
                .orElseThrow(() -> new EmployeeNotFoundException(salaryDTO.getEmployeeId()));

        salaryRepository.findByEmployeeIdAndPayPeriod(salaryDTO.getEmployeeId(), salaryDTO.getPayPeriod())
                .ifPresent(s -> {
                    throw new IllegalArgumentException("Salary record already exists for this employee for pay period "
                            + salaryDTO.getPayPeriod());
                });

        Salary salary = salaryMapper.toEntity(salaryDTO, employee);
        Salary saved = salaryRepository.save(salary);
        return salaryMapper.toDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public SalaryDTO getSalaryById(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Salary record not found with id: " + id));
        return salaryMapper.toDTO(salary);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalaryDTO> getSalariesByEmployee(Long employeeId) {
        if (!employeeRepository.existsById(employeeId)) {
            throw new EmployeeNotFoundException(employeeId);
        }
        return salaryRepository.findByEmployeeId(employeeId).stream()
                .map(salaryMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SalaryDTO updateSalary(Long id, SalaryDTO salaryDTO) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Salary record not found with id: " + id));
        Employee employee = employeeRepository.findById(salaryDTO.getEmployeeId())
                .orElseThrow(() -> new EmployeeNotFoundException(salaryDTO.getEmployeeId()));

        salaryMapper.updateEntityFromDTO(salaryDTO, salary, employee);
        Salary updated = salaryRepository.save(salary);
        return salaryMapper.toDTO(updated);
    }

    @Override
    @Transactional
    public void deleteSalary(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Salary record not found with id: " + id));
        salaryRepository.delete(salary);
    }
}
