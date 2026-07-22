/* ============================================================
   API client for the Employee Management System backend.
   Reads/writes its base URL from localStorage so it survives reloads.
   ============================================================ */

const Api = (() => {
  const STORAGE_BASE_URL = 'ems_api_base_url';
  const STORAGE_TOKEN = 'ems_token';
  const STORAGE_USER = 'ems_user';

  function getBaseUrl() {
    return localStorage.getItem(STORAGE_BASE_URL) || 'http://localhost:8080';
  }
  function setBaseUrl(url) {
    localStorage.setItem(STORAGE_BASE_URL, url.replace(/\/+$/, ''));
  }
  function getToken() {
    return localStorage.getItem(STORAGE_TOKEN) || '';
  }
  function setSession(token, user) {
    if (token) localStorage.setItem(STORAGE_TOKEN, token);
    if (user) localStorage.setItem(STORAGE_USER, JSON.stringify(user));
  }
  function clearSession() {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
  }
  function getUser() {
    try { return JSON.parse(localStorage.getItem(STORAGE_USER) || 'null'); }
    catch (e) { return null; }
  }

  async function request(path, { method = 'GET', body, auth = true, query } = {}) {
    let url = getBaseUrl() + path;
    if (query) {
      const qs = new URLSearchParams(
        Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')
      ).toString();
      if (qs) url += (path.includes('?') ? '&' : '?') + qs;
    }

    const headers = { 'Content-Type': 'application/json' };
    if (auth && getToken()) headers['Authorization'] = 'Bearer ' + getToken();

    let res;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (networkErr) {
      throw new ApiError(
        `Could not reach the backend at ${getBaseUrl()}. Check the address in Settings and confirm the server is running.`,
        0
      );
    }

    let payload = null;
    const text = await res.text();
    if (text) {
      try { payload = JSON.parse(text); } catch (e) { payload = text; }
    }

    if (!res.ok) {
      const message =
        (payload && (payload.message || payload.error)) ||
        `Request failed (${res.status})`;
      throw new ApiError(message, res.status, payload);
    }

    return payload;
  }

  class ApiError extends Error {
    constructor(message, status, payload) {
      super(message);
      this.status = status;
      this.payload = payload;
    }
  }

  // ---- unwrap the { success, message, data } envelope used by /api/v1/** ----
  function unwrap(payload) {
    if (payload && typeof payload === 'object' && 'data' in payload && 'success' in payload) {
      return payload.data;
    }
    return payload;
  }

  async function ping() {
    try {
      await fetch(getBaseUrl() + '/api/v1/departments', { method: 'GET' });
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    getBaseUrl, setBaseUrl, getToken, setSession, clearSession, getUser, ping, ApiError,

    // ---- auth ----
    auth: {
      login: (username, password) =>
        request('/api/v1/auth/login', { method: 'POST', auth: false, body: { username, password } }).then(unwrap),
      register: (username, email, password, role) =>
        request('/api/v1/auth/register', { method: 'POST', auth: false, body: { username, email, password, role } }).then(unwrap),
    },

    // ---- departments ----
    departments: {
      list: () => request('/api/v1/departments').then(unwrap),
      get: (id) => request(`/api/v1/departments/${id}`).then(unwrap),
      create: (dto) => request('/api/v1/departments', { method: 'POST', body: dto }).then(unwrap),
      update: (id, dto) => request(`/api/v1/departments/${id}`, { method: 'PUT', body: dto }).then(unwrap),
      remove: (id) => request(`/api/v1/departments/${id}`, { method: 'DELETE' }).then(unwrap),
    },

    // ---- employees ----
    employees: {
      list: (page = 0, size = 10, sortBy = 'id', direction = 'asc') =>
        request('/api/v1/employees', { query: { page, size, sortBy, direction } }).then(unwrap),
      byDepartment: (departmentId, page = 0, size = 50) =>
        request(`/api/v1/employees/department/${departmentId}`, { query: { page, size } }).then(unwrap),
      search: (name, page = 0, size = 10) =>
        request('/api/v1/employees/search', { query: { name, page, size } }).then(unwrap),
      get: (id) => request(`/api/v1/employees/${id}`).then(unwrap),
      create: (dto) => request('/api/v1/employees', { method: 'POST', body: dto }).then(unwrap),
      update: (id, dto) => request(`/api/v1/employees/${id}`, { method: 'PUT', body: dto }).then(unwrap),
      remove: (id) => request(`/api/v1/employees/${id}`, { method: 'DELETE' }).then(unwrap),
    },

    // ---- attendance ----
    attendance: {
      byEmployee: (employeeId) => request(`/api/v1/attendance/employee/${employeeId}`).then(unwrap),
      byEmployeeRange: (employeeId, startDate, endDate) =>
        request(`/api/v1/attendance/employee/${employeeId}/range`, { query: { startDate, endDate } }).then(unwrap),
      get: (id) => request(`/api/v1/attendance/${id}`).then(unwrap),
      mark: (dto) => request('/api/v1/attendance', { method: 'POST', body: dto }).then(unwrap),
      update: (id, dto) => request(`/api/v1/attendance/${id}`, { method: 'PUT', body: dto }).then(unwrap),
      remove: (id) => request(`/api/v1/attendance/${id}`, { method: 'DELETE' }).then(unwrap),
    },

    // ---- salaries ----
    salaries: {
      byEmployee: (employeeId) => request(`/api/v1/salaries/employee/${employeeId}`).then(unwrap),
      get: (id) => request(`/api/v1/salaries/${id}`).then(unwrap),
      create: (dto) => request('/api/v1/salaries', { method: 'POST', body: dto }).then(unwrap),
      update: (id, dto) => request(`/api/v1/salaries/${id}`, { method: 'PUT', body: dto }).then(unwrap),
      remove: (id) => request(`/api/v1/salaries/${id}`, { method: 'DELETE' }).then(unwrap),
    },

    // ---- tasks (unwrapped API — no envelope, different base path) ----
    tasks: {
      list: () => request('/api/tasks'),
      byEmployee: (employeeId) => request(`/api/tasks/employee/${employeeId}`),
      create: (dto) => request('/api/tasks', { method: 'POST', body: dto }),
      updateStatus: (id, status) => request(`/api/tasks/${id}/status`, { method: 'PUT', query: { status } }),
      remove: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
    },
  };
})();
