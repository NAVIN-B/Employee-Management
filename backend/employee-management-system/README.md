# Employee Management System

A REST API built with **Spring Boot 3**, **Spring Data JPA**, **Spring Security**, and **H2** for managing employees, departments, attendance, and salaries.

## Tech Stack
- Java 17
- Spring Boot 3.2.5
- Spring Data JPA / Hibernate
- Spring Security
- H2 in-memory database (swap for MySQL/PostgreSQL in production)
- springdoc-openapi (Swagger UI)
- Maven

## Project Structure
```
src/main/java/com/employeemanagement/
├── EmployeeManagementApplication.java   # Main entry point
├── config/                              # App, Security, Swagger config
├── controller/                          # REST controllers
├── service/ + service/impl/             # Business logic
├── repository/                          # Spring Data JPA repositories
├── entity/                              # JPA entities
├── dto/                                 # Data transfer objects
├── mapper/                              # Entity <-> DTO mappers
├── exception/                           # Custom exceptions + global handler
├── util/                                # Constants, date & validation helpers
├── enums/                               # Gender, EmployeeStatus, AttendanceStatus
└── response/                            # ApiResponse / ErrorResponse wrappers
```

## Getting Started

### Prerequisites
- JDK 17+
- Maven 3.8+

### Run the application
```bash
mvn spring-boot:run
```

The app starts on `http://localhost:8080`.

### H2 Console
`http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:employeedb`
- Username: `sa`
- Password: *(blank)*

### Swagger UI
`http://localhost:8080/swagger-ui.html`

## Sample API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/v1/departments` | Create department |
| GET    | `/api/v1/departments` | List departments |
| GET    | `/api/v1/departments/{id}` | Get department by id |
| PUT    | `/api/v1/departments/{id}` | Update department |
| DELETE | `/api/v1/departments/{id}` | Delete department |
| POST   | `/api/v1/employees` | Create employee |
| GET    | `/api/v1/employees?page=0&size=10&sortBy=id&direction=asc` | List employees (paged) |
| GET    | `/api/v1/employees/{id}` | Get employee by id |
| GET    | `/api/v1/employees/department/{departmentId}` | Employees by department |
| GET    | `/api/v1/employees/search?name=John` | Search employees by name |
| PUT    | `/api/v1/employees/{id}` | Update employee |
| DELETE | `/api/v1/employees/{id}` | Delete employee |
| POST   | `/api/v1/attendance` | Mark attendance |
| GET    | `/api/v1/attendance/employee/{employeeId}` | Attendance by employee |
| GET    | `/api/v1/attendance/employee/{employeeId}/range?startDate=2026-06-01&endDate=2026-06-30` | Attendance by date range |
| PUT    | `/api/v1/attendance/{id}` | Update attendance record |
| DELETE | `/api/v1/attendance/{id}` | Delete attendance record |
| POST   | `/api/v1/salaries` | Create salary record |
| GET    | `/api/v1/salaries/employee/{employeeId}` | Salaries by employee |
| PUT    | `/api/v1/salaries/{id}` | Update salary record |
| DELETE | `/api/v1/salaries/{id}` | Delete salary record |

## Sample Request — Create Employee
```json
POST /api/v1/employees
{
  "firstName": "Aditi",
  "lastName": "Sharma",
  "email": "aditi.sharma2@company.com",
  "phoneNumber": "+919876543210",
  "gender": "FEMALE",
  "dateOfBirth": "1994-05-12",
  "dateOfJoining": "2020-06-01",
  "designation": "Software Engineer",
  "departmentId": 1,
  "address": {
    "street": "12 MG Road",
    "city": "Bengaluru",
    "state": "Karnataka",
    "postalCode": "560001",
    "country": "India"
  }
}
```

## Response Format
All endpoints return a consistent envelope:
```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": { ... },
  "timestamp": "2026-07-20T10:15:30"
}
```

Errors follow:
```json
{
  "success": false,
  "message": "Employee not found with id: 99",
  "status": 404,
  "timestamp": "2026-07-20T10:15:30",
  "details": null
}
```

## Notes
- Sample data is seeded via `data.sql` on startup (3 departments-worth of demo employees + salaries).
- `spring.jpa.hibernate.ddl-auto=create-drop` regenerates the schema on every restart — switch to `validate` or `update` and point `spring.datasource.url` at a real database for production use.
- Security is configured to permit all `/api/v1/**` traffic for ease of local testing; wire in real authentication before deploying.
