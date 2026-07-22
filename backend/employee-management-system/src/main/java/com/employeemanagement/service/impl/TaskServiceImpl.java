package com.employeemanagement.service.impl;


import com.employeemanagement.dto.TaskDTO;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.entity.Task;
import com.employeemanagement.enums.TaskStatus;
import com.employeemanagement.mapper.TaskMapper;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.service.TaskService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;


import java.time.LocalDate;
import java.util.List;


@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {


    private final TaskRepository taskRepository;

    private final EmployeeRepository employeeRepository;



    @Override
    public TaskDTO createTask(TaskDTO dto){


        Employee employee =
                employeeRepository.findById(dto.getEmployeeId())
                        .orElseThrow(
                                ()->new RuntimeException("Employee not found"));



        Task task = new Task();

        task.setTaskTitle(dto.getTaskTitle());

        task.setDescription(dto.getDescription());

        task.setAssignedDate(LocalDate.now());

        task.setDueDate(dto.getDueDate());

        task.setStatus(TaskStatus.PENDING);

        task.setEmployee(employee);


        return TaskMapper.entityToDTO(
                taskRepository.save(task)
        );
    }




    @Override
    public List<TaskDTO> getAllTasks(){

        return taskRepository.findAll()
                .stream()
                .map(TaskMapper::entityToDTO)
                .toList();

    }




    @Override
    public List<TaskDTO> getEmployeeTasks(Long id){

        return taskRepository
                .findByEmployeeId(id)
                .stream()
                .map(TaskMapper::entityToDTO)
                .toList();

    }




    @Override
    public TaskDTO updateStatus(Long id,String status){

        Task task =
                taskRepository.findById(id)
                        .orElseThrow();


        task.setStatus(
                TaskStatus.valueOf(status));


        return TaskMapper.entityToDTO(
                taskRepository.save(task));

    }



    @Override
    public void deleteTask(Long id){

        taskRepository.deleteById(id);

    }

}