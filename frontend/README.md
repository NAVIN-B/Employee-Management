# The Roster — frontend for the Employee Management System

A plain HTML/CSS/JS frontend (no build step, no npm install) for the
Spring Boot `employee-management-system` API — employees, departments,
attendance, salary, tasks, plus login/register.

## Run it

1. Start the backend first:
   ```bash
   cd employee-management-system
   mvn spring-boot:run
   ```
   It boots on `http://localhost:8080` by default and already allows
   cross-origin requests from anywhere (see `AppConfig.corsConfigurer`).

2. Open this frontend. Either:
   - Double-click `index.html`, or
   - Serve it (recommended, avoids `file://` quirks):
     ```bash
     cd frontend
     python3 -m http.server 5173
     ```
     then visit `http://localhost:5173`.

3. On first load you'll see the sign-in screen. You can:
   - **Register** a new account (`/api/v1/auth/register`), or
   - **Sign in** with an existing one, or
   - **Continue without an account** — the backend's security config
     currently leaves `/api/v1/**` open (`permitAll()`), so every
     screen works with or without a token. If you lock those routes
     down later, the app already attaches `Authorization: Bearer <token>`
     to every request once you're signed in.

4. If your backend runs somewhere other than `localhost:8080`, open
   **Settings** in the sidebar and change the base URL. It's saved in
   `localStorage` so you only set it once per browser.

## What's included

| Screen | Backed by |
|---|---|
| Dashboard | quick counts pulled from employees/departments/tasks |
| Employees | `/api/v1/employees` — paged list, search, filter by department, create/edit/delete |
| Departments | `/api/v1/departments` — create/edit/delete, shows headcount |
| Attendance | `/api/v1/attendance` — mark, list per employee, filter by date range, delete |
| Salary | `/api/v1/salaries` — create per-employee salary records, delete |
| Tasks | `/api/tasks` — create, filter by employee, inline status change, delete |
| Settings | stores the API base URL locally |

## Notes

- The `/api/v1/**` endpoints return the backend's `{ success, message,
  data, timestamp }` envelope — `js/api.js` unwraps `data` for you.
- The `/api/tasks` endpoints (a separate controller) return plain
  JSON with no envelope — handled separately in the same client.
- No frameworks, no bundler. Everything is three files:
  `index.html`, `css/styles.css`, `js/api.js` + `js/app.js`.
