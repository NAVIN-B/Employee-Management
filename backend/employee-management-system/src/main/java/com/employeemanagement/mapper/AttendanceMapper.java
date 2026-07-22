package com.employeemanagement.mapper;

import com.employeemanagement.dto.AttendanceDTO;
import com.employeemanagement.entity.Attendance;
import com.employeemanagement.entity.Employee;
import org.springframework.stereotype.Component;

@Component
public class AttendanceMapper {

    public AttendanceDTO toDTO(Attendance attendance) {
        if (attendance == null) {
            return null;
        }
        AttendanceDTO dto = new AttendanceDTO();
        dto.setId(attendance.getId());
        dto.setAttendanceDate(attendance.getAttendanceDate());
        dto.setStatus(attendance.getStatus());
        dto.setCheckInTime(attendance.getCheckInTime());
        dto.setCheckOutTime(attendance.getCheckOutTime());
        dto.setRemarks(attendance.getRemarks());

        if (attendance.getEmployee() != null) {
            dto.setEmployeeId(attendance.getEmployee().getId());
            dto.setEmployeeName(attendance.getEmployee().getFirstName() + " " + attendance.getEmployee().getLastName());
        }

        return dto;
    }

    public Attendance toEntity(AttendanceDTO dto, Employee employee) {
        if (dto == null) {
            return null;
        }
        Attendance attendance = new Attendance();
        attendance.setId(dto.getId());
        attendance.setAttendanceDate(dto.getAttendanceDate());
        attendance.setStatus(dto.getStatus());
        attendance.setCheckInTime(dto.getCheckInTime());
        attendance.setCheckOutTime(dto.getCheckOutTime());
        attendance.setRemarks(dto.getRemarks());
        attendance.setEmployee(employee);
        return attendance;
    }

    public void updateEntityFromDTO(AttendanceDTO dto, Attendance attendance, Employee employee) {
        attendance.setAttendanceDate(dto.getAttendanceDate());
        attendance.setStatus(dto.getStatus());
        attendance.setCheckInTime(dto.getCheckInTime());
        attendance.setCheckOutTime(dto.getCheckOutTime());
        attendance.setRemarks(dto.getRemarks());
        attendance.setEmployee(employee);
    }
}
