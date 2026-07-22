package com.employeemanagement.entity;

import com.employeemanagement.enums.TaskStatus;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Data
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long taskId;

    private String taskTitle;

    private String description;

    private LocalDate assignedDate;

    private LocalDate dueDate;


    @Enumerated(EnumType.STRING)
    private TaskStatus status;


    // Many tasks belong to one employee
    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;
}