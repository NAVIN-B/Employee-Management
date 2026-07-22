package com.employeemanagement.mapper;

import com.employeemanagement.dto.TaskDTO;
import com.employeemanagement.entity.Task;


public class TaskMapper {


    public static TaskDTO entityToDTO(Task task){

        TaskDTO dto = new TaskDTO();


        dto.setTaskId(task.getTaskId());

        dto.setTaskTitle(task.getTaskTitle());

        dto.setDescription(task.getDescription());

        dto.setAssignedDate(task.getAssignedDate());

        dto.setDueDate(task.getDueDate());

        dto.setStatus(task.getStatus());


        if(task.getEmployee()!=null){

            dto.setEmployeeId(
                    task.getEmployee().getId()
            );

        }


        return dto;

    }


}