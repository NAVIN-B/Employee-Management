package com.employeemanagement.repository;

import com.employeemanagement.entity.Salary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SalaryRepository extends JpaRepository<Salary, Long> {

    List<Salary> findByEmployeeId(Long employeeId);

    Optional<Salary> findByEmployeeIdAndPayPeriod(Long employeeId, String payPeriod);

    List<Salary> findByPayPeriod(String payPeriod);
}
