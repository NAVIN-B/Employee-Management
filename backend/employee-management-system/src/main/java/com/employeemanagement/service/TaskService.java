package com.employeemanagement.service;


import com.employeemanagement.dto.TaskDTO;

import java.util.List;


public interface TaskService {


    TaskDTO createTask(TaskDTO taskDTO);


    List<TaskDTO> getAllTasks();


    List<TaskDTO> getEmployeeTasks(Long employeeId);


    TaskDTO updateStatus(Long taskId,String status);


    void deleteTask(Long taskId);

}