INSERT INTO departments (department_name, description) VALUES
('Engineering', 'Handles product development and technical operations'),
('Human Resources', 'Manages recruitment, employee relations and policies'),
('Finance', 'Handles budgeting, payroll and financial planning'),
('Sales', 'Manages client relationships and revenue generation');

INSERT INTO employees (first_name, last_name, email, phone_number, gender, date_of_birth, date_of_joining, status, designation, street, city, state, postal_code, country, department_id, created_at, updated_at) VALUES
('Aditi', 'Sharma', 'aditi.sharma@company.com', '+919876543210', 'FEMALE', '1994-05-12', '2020-06-01', 'ACTIVE', 'Software Engineer', '12 MG Road', 'Bengaluru', 'Karnataka', '560001', 'India', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Rohan', 'Verma', 'rohan.verma@company.com', '+919876500000', 'MALE', '1990-11-23', '2018-03-15', 'ACTIVE', 'HR Manager', '45 Park Street', 'Mumbai', 'Maharashtra', '400001', 'India', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Neha', 'Iyer', 'neha.iyer@company.com', '+919812345678', 'FEMALE', '1992-02-18', '2019-09-10', 'ACTIVE', 'Financial Analyst', '78 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 'India', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO salaries (employee_id, basic_salary, allowances, deductions, net_salary, pay_period) VALUES
(1, 80000.00, 10000.00, 5000.00, 85000.00, '2026-06'),
(2, 95000.00, 12000.00, 6000.00, 101000.00, '2026-06'),
(3, 70000.00, 8000.00, 4000.00, 74000.00, '2026-06');
