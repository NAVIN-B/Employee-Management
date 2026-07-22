package com.employeemanagement.controller;

import com.employeemanagement.dto.AttendanceDTO;
import com.employeemanagement.response.ApiResponse;
import com.employeemanagement.service.AttendanceService;
import com.employeemanagement.util.AppConstants;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping
    public ApiResponse<AttendanceDTO> markAttendance(@Valid @RequestBody AttendanceDTO attendanceDTO) {
        AttendanceDTO marked = attendanceService.markAttendance(attendanceDTO);
        return ApiResponse.success(AppConstants.ATTENDANCE_MARKED, marked);
    }

    @GetMapping("/{id}")
    public ApiResponse<AttendanceDTO> getAttendanceById(@PathVariable Long id) {
        AttendanceDTO attendance = attendanceService.getAttendanceById(id);
        return ApiResponse.success(AppConstants.ATTENDANCE_FETCHED, attendance);
    }

    @GetMapping("/employee/{employeeId}")
    public ApiResponse<List<AttendanceDTO>> getAttendanceByEmployee(@PathVariable Long employeeId) {
        List<AttendanceDTO> records = attendanceService.getAttendanceByEmployee(employeeId);
        return ApiResponse.success(AppConstants.ATTENDANCE_FETCHED, records);
    }

    @GetMapping("/employee/{employeeId}/range")
    public ApiResponse<List<AttendanceDTO>> getAttendanceByEmployeeAndDateRange(
            @PathVariable Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        List<AttendanceDTO> records = attendanceService.getAttendanceByEmployeeAndDateRange(employeeId, startDate, endDate);
        return ApiResponse.success(AppConstants.ATTENDANCE_FETCHED, records);
    }

    @PutMapping("/{id}")
    public ApiResponse<AttendanceDTO> updateAttendance(@PathVariable Long id,
                                                         @Valid @RequestBody AttendanceDTO attendanceDTO) {
        AttendanceDTO updated = attendanceService.updateAttendance(id, attendanceDTO);
        return ApiResponse.success(AppConstants.ATTENDANCE_UPDATED, updated);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public ApiResponse<Void> deleteAttendance(@PathVariable Long id) {
        attendanceService.deleteAttendance(id);
        return ApiResponse.success(AppConstants.ATTENDANCE_DELETED, null);
    }
}
