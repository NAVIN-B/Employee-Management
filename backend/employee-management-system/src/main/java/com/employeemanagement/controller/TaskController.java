package com.employeemanagement.controller;


import com.employeemanagement.dto.TaskDTO;
import com.employeemanagement.service.TaskService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;



@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {


    private final TaskService taskService;



    // Manager assign task

    @PostMapping
    public TaskDTO createTask(
            @RequestBody TaskDTO dto){

        return taskService.createTask(dto);

    }




    // View all tasks

    @GetMapping
    public List<TaskDTO> getTasks(){

        return taskService.getAllTasks();

    }




    // Employee task list

    @GetMapping("/employee/{id}")
    public List<TaskDTO> employeeTasks(
            @PathVariable Long id){

        return taskService.getEmployeeTasks(id);

    }




    // Update task status

    @PutMapping("/{id}/status")
    public TaskDTO updateStatus(
            @PathVariable Long id,
            @RequestParam String status){

        return taskService.updateStatus(id,status);

    }




    @DeleteMapping("/{id}")
    public String delete(
            @PathVariable Long id){

        taskService.deleteTask(id);

        return "Task Deleted";

    }

}