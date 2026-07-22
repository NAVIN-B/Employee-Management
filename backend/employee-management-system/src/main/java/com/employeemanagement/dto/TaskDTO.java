package com.employeemanagement.dto;

import com.employeemanagement.enums.TaskStatus;
import lombok.Data;

import java.time.LocalDate;


@Data
public class TaskDTO {

    private Long taskId;

    private String taskTitle;

    private String description;

    private LocalDate assignedDate;

    private LocalDate dueDate;

    private TaskStatus status;

    private Long employeeId;

}