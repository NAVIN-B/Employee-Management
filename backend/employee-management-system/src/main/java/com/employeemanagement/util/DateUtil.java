package com.employeemanagement.util;

import java.time.LocalDate;
import java.time.Period;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;

public final class DateUtil {

    private DateUtil() {
    }

    public static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    public static final DateTimeFormatter PAY_PERIOD_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM");

    public static int calculateAge(LocalDate dateOfBirth) {
        if (dateOfBirth == null) {
            return 0;
        }
        return Period.between(dateOfBirth, LocalDate.now()).getYears();
    }

    public static boolean isValidPayPeriod(String payPeriod) {
        try {
            YearMonth.parse(payPeriod, PAY_PERIOD_FORMATTER);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static String formatDate(LocalDate date) {
        return date != null ? date.format(DATE_FORMATTER) : null;
    }

    public static long calculateYearsOfService(LocalDate dateOfJoining) {
        if (dateOfJoining == null) {
            return 0;
        }
        return Period.between(dateOfJoining, LocalDate.now()).getYears();
    }
}
