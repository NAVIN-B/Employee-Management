package com.employeemanagement.service;

import com.employeemanagement.dto.AttendanceDTO;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceService {

    AttendanceDTO markAttendance(AttendanceDTO attendanceDTO);

    AttendanceDTO getAttendanceById(Long id);

    List<AttendanceDTO> getAttendanceByEmployee(Long employeeId);

    List<AttendanceDTO> getAttendanceByEmployeeAndDateRange(Long employeeId, LocalDate startDate, LocalDate endDate);

    AttendanceDTO updateAttendance(Long id, AttendanceDTO attendanceDTO);

    void deleteAttendance(Long id);
}
