/* ============================================================
   The Roster — app logic
   ============================================================ */

const State = {
  employees: [],          // cache of current employee page (for selects)
  allEmployeesLite: [],   // {id, name} pairs across pages, built lazily
  departments: [],
  employeePage: 0,
  employeePageSize: 10,
  employeeTotalPages: 1,
};

// ---------------------------------------------------------------
// small DOM helpers
// ---------------------------------------------------------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (v) => (v === null || v === undefined) ? '' : String(v).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function toast(message, type = '') {
  const el = $('#toast');
  el.textContent = message;
  el.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.className = 'toast'; }, 3200);
}

function fmtDate(d) {
  if (!d) return '&mdash;';
  return d;
}

function pill(text, kind) {
  return `<span class="pill pill-${kind}">${esc(text)}</span>`;
}

function statusPillKind(status) {
  const map = {
    ACTIVE: 'teal', PRESENT: 'teal', COMPLETED: 'teal',
    ON_LEAVE: 'amber', HALF_DAY: 'amber', PENDING: 'amber', IN_PROGRESS: 'amber',
    INACTIVE: 'grey', HOLIDAY: 'grey',
    TERMINATED: 'sienna', ABSENT: 'sienna',
  };
  return map[status] || 'grey';
}

// ---------------------------------------------------------------
// AUTH SCREEN
// ---------------------------------------------------------------
function initAuthScreen() {
  $$('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const which = tab.dataset.form;
      $('#loginForm').classList.toggle('hidden', which !== 'login');
      $('#registerForm').classList.toggle('hidden', which !== 'register');
    });
  });

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#loginMsg');
    msg.textContent = '';
    msg.className = 'auth-msg';
    try {
      const res = await Api.auth.login($('#loginUsername').value.trim(), $('#loginPassword').value);
      Api.setSession(res.token, { username: res.username, email: res.email, role: res.role });
      enterApp();
    } catch (err) {
      msg.textContent = err.message || 'Sign in failed.';
      msg.className = 'auth-msg err';
    }
  });

  $('#registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#registerMsg');
    msg.textContent = '';
    msg.className = 'auth-msg';
    try {
      const res = await Api.auth.register(
        $('#regUsername').value.trim(),
        $('#regEmail').value.trim(),
        $('#regPassword').value,
        $('#regRole').value
      );
      Api.setSession(res.token, { username: res.username, email: res.email, role: res.role });
      enterApp();
    } catch (err) {
      msg.textContent = err.message || 'Registration failed.';
      msg.className = 'auth-msg err';
    }
  });

  $('#skipAuthBtn').addEventListener('click', () => enterApp());
}

function enterApp() {
  $('#authScreen').classList.add('hidden');
  $('#app').classList.remove('hidden');
  const user = Api.getUser();
  $('#sideUser').textContent = user ? `${user.username} · ${(user.role || '').replace('ROLE_', '')}` : 'guest session';
  checkConnection();
  loadDepartments().then(() => switchView('dashboard'));
}

$('#logoutBtn').addEventListener('click', () => {
  Api.clearSession();
  $('#app').classList.add('hidden');
  $('#authScreen').classList.remove('hidden');
});

// ---------------------------------------------------------------
// CONNECTION STATUS
// ---------------------------------------------------------------
async function checkConnection() {
  const dot = $('#connDot'), label = $('#connLabel');
  dot.className = 'conn-dot';
  label.textContent = 'checking…';
  const ok = await Api.ping();
  dot.className = 'conn-dot ' + (ok ? 'ok' : 'bad');
  label.textContent = ok ? Api.getBaseUrl().replace(/^https?:\/\//, '') : 'unreachable';
}

// ---------------------------------------------------------------
// NAVIGATION
// ---------------------------------------------------------------
const VIEW_TITLES = {
  dashboard: ['01', 'Dashboard'],
  employees: ['02', 'Employees'],
  departments: ['03', 'Departments'],
  attendance: ['04', 'Attendance'],
  salaries: ['05', 'Salary'],
  tasks: ['06', 'Tasks'],
  settings: ['·', 'Settings'],
};

function switchView(view) {
  $$('.side-link').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  const [idx, title] = VIEW_TITLES[view] || ['', view];
  $('#viewEyebrow').textContent = `Ledger entry · ${idx}`;
  $('#viewTitle').textContent = title;

  if (view === 'dashboard') loadDashboard();
  if (view === 'employees') loadEmployees();
  if (view === 'departments') loadDepartments(true);
  if (view === 'attendance') loadAttendanceView();
  if (view === 'salaries') loadSalaryView();
  if (view === 'tasks') loadTasksView();
  if (view === 'settings') $('#apiBaseUrl').value = Api.getBaseUrl();
}

$$('.side-link[data-view]').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

// ---------------------------------------------------------------
// SETTINGS
// ---------------------------------------------------------------
$('#settingsForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const val = $('#apiBaseUrl').value.trim();
  if (!val) return;
  Api.setBaseUrl(val);
  $('#settingsMsg').textContent = 'Saved.';
  $('#settingsMsg').className = 'auth-msg ok';
  checkConnection();
  setTimeout(() => { $('#settingsMsg').textContent = ''; }, 2000);
});

// ---------------------------------------------------------------
// MODAL
// ---------------------------------------------------------------
function openModal(title, bodyHtml) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHtml;
  $('#modalBackdrop').classList.remove('hidden');
}
function closeModal() {
  $('#modalBackdrop').classList.add('hidden');
  $('#modalBody').innerHTML = '';
}
$('#modalClose').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'modalBackdrop') closeModal(); });

function employeeOptionsHtml(selectedId) {
  return State.allEmployeesLite.map(e =>
    `<option value="${e.id}" ${String(e.id) === String(selectedId) ? 'selected' : ''}>${esc(e.name)} (#${e.id})</option>`
  ).join('');
}

// ---------------------------------------------------------------
// DASHBOARD
// ---------------------------------------------------------------
async function loadDashboard() {
  try {
    const [empPage, depts, tasks] = await Promise.all([
      Api.employees.list(0, 5),
      Api.departments.list(),
      Api.tasks.list().catch(() => []),
    ]);
    $('#statEmployees').textContent = empPage.totalElements ?? empPage.content?.length ?? '—';
    $('#statDepartments').textContent = depts.length;
    const openTasks = (tasks || []).filter(t => t.status !== 'COMPLETED').length;
    $('#statTasksOpen').textContent = openTasks;
    $('#statPresentToday').textContent = '—';

    const tbody = $('#dashRecentTable tbody');
    tbody.innerHTML = '';
    const rows = empPage.content || [];
    if (!rows.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="5">No employees recorded yet. Add the first one from the Employees ledger.</td></tr>`;
    } else {
      rows.forEach(emp => {
        tbody.innerHTML += `<tr>
          <td class="id-cell">#${emp.id}</td>
          <td>${esc(emp.firstName)} ${esc(emp.lastName)}</td>
          <td>${esc(emp.departmentName || '—')}</td>
          <td>${esc(emp.designation || '—')}</td>
          <td>${pill(emp.status || '—', statusPillKind(emp.status))}</td>
        </tr>`;
      });
    }
  } catch (err) {
    toast(err.message, 'err');
  }
}

// ---------------------------------------------------------------
// DEPARTMENTS
// ---------------------------------------------------------------
async function loadDepartments(render) {
  try {
    const depts = await Api.departments.list();
    State.departments = depts;

    const deptFilter = $('#empDeptFilter');
    const currentFilter = deptFilter.value;
    deptFilter.innerHTML = '<option value="">All departments</option>' +
      depts.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
    deptFilter.value = currentFilter;

    if (render) renderDepartments(depts);
    return depts;
  } catch (err) {
    toast(err.message, 'err');
    return [];
  }
}

function renderDepartments(depts) {
  const tbody = $('#departmentTable tbody');
  tbody.innerHTML = '';
  if (!depts.length) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="5">No departments on file yet.</td></tr>`;
    return;
  }
  depts.forEach(d => {
    tbody.innerHTML += `<tr>
      <td class="id-cell">#${d.id}</td>
      <td>${esc(d.name)}</td>
      <td>${esc(d.description || '—')}</td>
      <td>${d.employeeCount ?? 0}</td>
      <td><div class="row-actions">
        <button class="btn btn-sm" data-edit-dept="${d.id}">Edit</button>
        <button class="btn btn-sm btn-danger" data-del-dept="${d.id}">Delete</button>
      </div></td>
    </tr>`;
  });
  $$('[data-edit-dept]', tbody).forEach(b => b.addEventListener('click', () => openDepartmentModal(b.dataset.editDept)));
  $$('[data-del-dept]', tbody).forEach(b => b.addEventListener('click', () => deleteDepartment(b.dataset.delDept)));
}

function openDepartmentModal(id) {
  const dept = id ? State.departments.find(d => String(d.id) === String(id)) : null;
  openModal(dept ? 'Edit department' : 'New department', `
    <form id="deptForm" class="form-grid">
      <label class="full">Name
        <input type="text" id="dName" required value="${esc(dept?.name || '')}">
      </label>
      <label class="full">Description
        <textarea id="dDesc" rows="3">${esc(dept?.description || '')}</textarea>
      </label>
      <div class="full form-actions">
        <button type="button" class="btn" id="deptCancel">Cancel</button>
        <button type="submit" class="btn btn-primary">${dept ? 'Save changes' : 'Create department'}</button>
      </div>
      <p class="form-msg full" id="deptFormMsg"></p>
    </form>
  `);
  $('#deptCancel').addEventListener('click', closeModal);
  $('#deptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dto = { name: $('#dName').value.trim(), description: $('#dDesc').value.trim() };
    try {
      if (dept) await Api.departments.update(dept.id, dto);
      else await Api.departments.create(dto);
      closeModal();
      toast(dept ? 'Department updated.' : 'Department created.', 'ok');
      loadDepartments(true);
    } catch (err) {
      $('#deptFormMsg').textContent = err.message;
    }
  });
}
$('#addDepartmentBtn').addEventListener('click', () => openDepartmentModal());

async function deleteDepartment(id) {
  if (!confirm('Delete this department? This cannot be undone.')) return;
  try {
    await Api.departments.remove(id);
    toast('Department deleted.', 'ok');
    loadDepartments(true);
  } catch (err) {
    toast(err.message, 'err');
  }
}

// ---------------------------------------------------------------
// EMPLOYEES
// ---------------------------------------------------------------
async function loadEmployees(page = 0) {
  try {
    const search = $('#empSearch').value.trim();
    const deptId = $('#empDeptFilter').value;
    let result;
    if (search) result = await Api.employees.search(search, page, State.employeePageSize);
    else if (deptId) result = await Api.employees.byDepartment(deptId, page, State.employeePageSize);
    else result = await Api.employees.list(page, State.employeePageSize);

    State.employees = result.content || [];
    State.employeePage = result.number ?? page;
    State.employeeTotalPages = result.totalPages ?? 1;
    renderEmployees(State.employees);
    renderEmployeePager();
    refreshEmployeeLite();
  } catch (err) {
    toast(err.message, 'err');
  }
}

async function refreshEmployeeLite() {
  // Build a light id->name list from the first couple of pages for use in selects.
  try {
    const first = await Api.employees.list(0, 100);
    State.allEmployeesLite = (first.content || []).map(e => ({ id: e.id, name: `${e.firstName} ${e.lastName}` }));
    populateEmployeeSelects();
  } catch (e) { /* non-fatal */ }
}

function populateEmployeeSelects() {
  const opts = '<option value="">Select employee…</option>' + employeeOptionsHtml();
  ['#attEmployeeSelect', '#salEmployeeSelect'].forEach(sel => {
    const el = $(sel);
    const cur = el.value;
    el.innerHTML = opts;
    el.value = cur;
  });
  const taskFilter = $('#taskEmployeeFilter');
  const cur = taskFilter.value;
  taskFilter.innerHTML = '<option value="">All employees</option>' + employeeOptionsHtml();
  taskFilter.value = cur;
}

function renderEmployees(list) {
  const tbody = $('#employeeTable tbody');
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No employees match. Try clearing the search or add a new one.</td></tr>`;
    return;
  }
  list.forEach(emp => {
    tbody.innerHTML += `<tr>
      <td class="id-cell">#${emp.id}</td>
      <td>${esc(emp.firstName)} ${esc(emp.lastName)}</td>
      <td>${esc(emp.email)}</td>
      <td>${esc(emp.departmentName || '—')}</td>
      <td>${esc(emp.designation || '—')}</td>
      <td>${fmtDate(emp.dateOfJoining)}</td>
      <td>${pill(emp.status || '—', statusPillKind(emp.status))}</td>
      <td><div class="row-actions">
        <button class="btn btn-sm" data-edit-emp="${emp.id}">Edit</button>
        <button class="btn btn-sm btn-danger" data-del-emp="${emp.id}">Delete</button>
      </div></td>
    </tr>`;
  });
  $$('[data-edit-emp]', tbody).forEach(b => b.addEventListener('click', () => openEmployeeModal(b.dataset.editEmp)));
  $$('[data-del-emp]', tbody).forEach(b => b.addEventListener('click', () => deleteEmployee(b.dataset.delEmp)));
}

function renderEmployeePager() {
  const pager = $('#employeePager');
  pager.innerHTML = `
    <button id="empPrev" ${State.employeePage <= 0 ? 'disabled' : ''}>&larr; Prev</button>
    <span>Page ${State.employeePage + 1} of ${Math.max(State.employeeTotalPages, 1)}</span>
    <button id="empNext" ${State.employeePage + 1 >= State.employeeTotalPages ? 'disabled' : ''}>Next &rarr;</button>
  `;
  $('#empPrev')?.addEventListener('click', () => loadEmployees(State.employeePage - 1));
  $('#empNext')?.addEventListener('click', () => loadEmployees(State.employeePage + 1));
}

let searchDebounce;
$('#empSearch').addEventListener('input', () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => loadEmployees(0), 350);
});
$('#empDeptFilter').addEventListener('change', () => loadEmployees(0));

function openEmployeeModal(id) {
  const emp = id ? State.employees.find(e => String(e.id) === String(id)) : null;
  const addr = emp?.address || {};
  openModal(emp ? 'Edit employee' : 'New employee', `
    <form id="empForm" class="form-grid">
      <label>First name<input type="text" id="eFirst" required value="${esc(emp?.firstName || '')}"></label>
      <label>Last name<input type="text" id="eLast" required value="${esc(emp?.lastName || '')}"></label>
      <label class="full">Email<input type="email" id="eEmail" required value="${esc(emp?.email || '')}"></label>
      <label>Phone<input type="text" id="ePhone" value="${esc(emp?.phoneNumber || '')}"></label>
      <label>Gender
        <select id="eGender">
          <option value="">—</option>
          <option value="MALE" ${emp?.gender === 'MALE' ? 'selected' : ''}>Male</option>
          <option value="FEMALE" ${emp?.gender === 'FEMALE' ? 'selected' : ''}>Female</option>
          <option value="OTHER" ${emp?.gender === 'OTHER' ? 'selected' : ''}>Other</option>
        </select>
      </label>
      <label>Date of birth<input type="date" id="eDob" value="${esc(emp?.dateOfBirth || '')}"></label>
      <label>Date of joining<input type="date" id="eDoj" required value="${esc(emp?.dateOfJoining || '')}"></label>
      <label>Designation<input type="text" id="eDesig" value="${esc(emp?.designation || '')}"></label>
      <label>Status
        <select id="eStatus">
          <option value="">—</option>
          ${['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED'].map(s =>
            `<option value="${s}" ${emp?.status === s ? 'selected' : ''}>${s.replace('_', ' ')}</option>`).join('')}
        </select>
      </label>
      <label class="full">Department
        <select id="eDept" required>
          <option value="">Select department…</option>
          ${State.departments.map(d => `<option value="${d.id}" ${String(emp?.departmentId) === String(d.id) ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
        </select>
      </label>

      <div class="section-label">Address</div>
      <label>Street<input type="text" id="eStreet" value="${esc(addr.street || '')}"></label>
      <label>City<input type="text" id="eCity" value="${esc(addr.city || '')}"></label>
      <label>State<input type="text" id="eState" value="${esc(addr.state || '')}"></label>
      <label>Postal code<input type="text" id="ePostal" value="${esc(addr.postalCode || '')}"></label>
      <label class="full">Country<input type="text" id="eCountry" value="${esc(addr.country || '')}"></label>

      <div class="full form-actions">
        <button type="button" class="btn" id="empCancel">Cancel</button>
        <button type="submit" class="btn btn-primary">${emp ? 'Save changes' : 'Add employee'}</button>
      </div>
      <p class="form-msg full" id="empFormMsg"></p>
    </form>
  `);
  $('#empCancel').addEventListener('click', closeModal);
  $('#empForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dto = {
      firstName: $('#eFirst').value.trim(),
      lastName: $('#eLast').value.trim(),
      email: $('#eEmail').value.trim(),
      phoneNumber: $('#ePhone').value.trim() || null,
      gender: $('#eGender').value || null,
      dateOfBirth: $('#eDob').value || null,
      dateOfJoining: $('#eDoj').value,
      designation: $('#eDesig').value.trim() || null,
      status: $('#eStatus').value || null,
      departmentId: Number($('#eDept').value),
      address: {
        street: $('#eStreet').value.trim() || null,
        city: $('#eCity').value.trim() || null,
        state: $('#eState').value.trim() || null,
        postalCode: $('#ePostal').value.trim() || null,
        country: $('#eCountry').value.trim() || null,
      },
    };
    try {
      if (emp) await Api.employees.update(emp.id, dto);
      else await Api.employees.create(dto);
      closeModal();
      toast(emp ? 'Employee updated.' : 'Employee added.', 'ok');
      loadEmployees(State.employeePage);
      loadDepartments(true);
    } catch (err) {
      $('#empFormMsg').textContent = err.message;
    }
  });
}
$('#addEmployeeBtn').addEventListener('click', () => openEmployeeModal());

async function deleteEmployee(id) {
  if (!confirm('Delete this employee record? This cannot be undone.')) return;
  try {
    await Api.employees.remove(id);
    toast('Employee deleted.', 'ok');
    loadEmployees(State.employeePage);
  } catch (err) {
    toast(err.message, 'err');
  }
}

// ---------------------------------------------------------------
// ATTENDANCE
// ---------------------------------------------------------------
async function loadAttendanceView() {
  populateEmployeeSelects();
  $('#attendanceTable tbody').innerHTML = '';
  $('#attendanceHint').classList.remove('hidden');
}

async function loadAttendanceForEmployee(employeeId, startDate, endDate) {
  if (!employeeId) return;
  try {
    const records = startDate && endDate
      ? await Api.attendance.byEmployeeRange(employeeId, startDate, endDate)
      : await Api.attendance.byEmployee(employeeId);
    renderAttendance(records);
  } catch (err) {
    toast(err.message, 'err');
  }
}

function renderAttendance(records) {
  const tbody = $('#attendanceTable tbody');
  tbody.innerHTML = '';
  $('#attendanceHint').classList.toggle('hidden', records.length > 0);
  if (!records.length) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No attendance records for this selection.</td></tr>`;
    return;
  }
  records.forEach(a => {
    tbody.innerHTML += `<tr>
      <td class="id-cell">#${a.id}</td>
      <td>${esc(a.employeeName || a.employeeId)}</td>
      <td>${fmtDate(a.attendanceDate)}</td>
      <td>${pill(a.status, statusPillKind(a.status))}</td>
      <td>${esc(a.checkInTime || '—')}</td>
      <td>${esc(a.checkOutTime || '—')}</td>
      <td>${esc(a.remarks || '—')}</td>
      <td><div class="row-actions">
        <button class="btn btn-sm btn-danger" data-del-att="${a.id}">Delete</button>
      </div></td>
    </tr>`;
  });
  $$('[data-del-att]', tbody).forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Delete this attendance record?')) return;
    try {
      await Api.attendance.remove(b.dataset.delAtt);
      toast('Attendance record deleted.', 'ok');
      loadAttendanceForEmployee($('#attEmployeeSelect').value, $('#attStartDate').value, $('#attEndDate').value);
    } catch (err) { toast(err.message, 'err'); }
  }));
}

$('#attEmployeeSelect').addEventListener('change', (e) => loadAttendanceForEmployee(e.target.value));
$('#attFilterBtn').addEventListener('click', () => {
  const id = $('#attEmployeeSelect').value;
  if (!id) { toast('Select an employee first.', 'err'); return; }
  loadAttendanceForEmployee(id, $('#attStartDate').value, $('#attEndDate').value);
});

$('#addAttendanceBtn').addEventListener('click', () => {
  openModal('Mark attendance', `
    <form id="attForm" class="form-grid">
      <label class="full">Employee
        <select id="aEmp" required><option value="">Select employee…</option>${employeeOptionsHtml($('#attEmployeeSelect').value)}</select>
      </label>
      <label>Date<input type="date" id="aDate" required value="${new Date().toISOString().slice(0,10)}"></label>
      <label>Status
        <select id="aStatus" required>
          ${['PRESENT', 'ABSENT', 'HALF_DAY', 'ON_LEAVE', 'HOLIDAY'].map(s => `<option value="${s}">${s.replace('_', ' ')}</option>`).join('')}
        </select>
      </label>
      <label>Check in<input type="time" id="aIn"></label>
      <label>Check out<input type="time" id="aOut"></label>
      <label class="full">Remarks<input type="text" id="aRemarks"></label>
      <div class="full form-actions">
        <button type="button" class="btn" id="attCancel">Cancel</button>
        <button type="submit" class="btn btn-primary">Save entry</button>
      </div>
      <p class="form-msg full" id="attFormMsg"></p>
    </form>
  `);
  $('#attCancel').addEventListener('click', closeModal);
  $('#attForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dto = {
      employeeId: Number($('#aEmp').value),
      attendanceDate: $('#aDate').value,
      status: $('#aStatus').value,
      checkInTime: $('#aIn').value || null,
      checkOutTime: $('#aOut').value || null,
      remarks: $('#aRemarks').value.trim() || null,
    };
    try {
      await Api.attendance.mark(dto);
      closeModal();
      toast('Attendance marked.', 'ok');
      $('#attEmployeeSelect').value = dto.employeeId;
      loadAttendanceForEmployee(dto.employeeId);
    } catch (err) {
      $('#attFormMsg').textContent = err.message;
    }
  });
});

// ---------------------------------------------------------------
// SALARIES
// ---------------------------------------------------------------
async function loadSalaryView() {
  populateEmployeeSelects();
  $('#salaryTable tbody').innerHTML = '';
  $('#salaryHint').classList.remove('hidden');
}

async function loadSalaryForEmployee(employeeId) {
  if (!employeeId) return;
  try {
    const records = await Api.salaries.byEmployee(employeeId);
    renderSalaries(records);
  } catch (err) {
    toast(err.message, 'err');
  }
}

function money(v) {
  if (v === null || v === undefined) return '—';
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function renderSalaries(records) {
  const tbody = $('#salaryTable tbody');
  tbody.innerHTML = '';
  $('#salaryHint').classList.toggle('hidden', records.length > 0);
  if (!records.length) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No salary records for this employee yet.</td></tr>`;
    return;
  }
  records.forEach(s => {
    tbody.innerHTML += `<tr>
      <td class="id-cell">#${s.id}</td>
      <td>${esc(s.employeeName || s.employeeId)}</td>
      <td>${esc(s.payPeriod)}</td>
      <td>${money(s.basicSalary)}</td>
      <td>${money(s.allowances)}</td>
      <td>${money(s.deductions)}</td>
      <td><strong>${money(s.netSalary)}</strong></td>
      <td><div class="row-actions">
        <button class="btn btn-sm btn-danger" data-del-sal="${s.id}">Delete</button>
      </div></td>
    </tr>`;
  });
  $$('[data-del-sal]', tbody).forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Delete this salary record?')) return;
    try {
      await Api.salaries.remove(b.dataset.delSal);
      toast('Salary record deleted.', 'ok');
      loadSalaryForEmployee($('#salEmployeeSelect').value);
    } catch (err) { toast(err.message, 'err'); }
  }));
}

$('#salEmployeeSelect').addEventListener('change', (e) => loadSalaryForEmployee(e.target.value));

$('#addSalaryBtn').addEventListener('click', () => {
  openModal('New salary record', `
    <form id="salForm" class="form-grid">
      <label class="full">Employee
        <select id="sEmp" required><option value="">Select employee…</option>${employeeOptionsHtml($('#salEmployeeSelect').value)}</select>
      </label>
      <label>Pay period<input type="text" id="sPeriod" placeholder="e.g. 2026-07" required></label>
      <label>Basic salary<input type="number" step="0.01" id="sBasic" required></label>
      <label>Allowances<input type="number" step="0.01" id="sAllow" value="0"></label>
      <label>Deductions<input type="number" step="0.01" id="sDeduct" value="0"></label>
      <div class="full form-actions">
        <button type="button" class="btn" id="salCancel">Cancel</button>
        <button type="submit" class="btn btn-primary">Save record</button>
      </div>
      <p class="form-msg full" id="salFormMsg"></p>
    </form>
  `);
  $('#salCancel').addEventListener('click', closeModal);
  $('#salForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dto = {
      employeeId: Number($('#sEmp').value),
      payPeriod: $('#sPeriod').value.trim(),
      basicSalary: Number($('#sBasic').value),
      allowances: Number($('#sAllow').value || 0),
      deductions: Number($('#sDeduct').value || 0),
    };
    try {
      await Api.salaries.create(dto);
      closeModal();
      toast('Salary record created.', 'ok');
      $('#salEmployeeSelect').value = dto.employeeId;
      loadSalaryForEmployee(dto.employeeId);
    } catch (err) {
      $('#salFormMsg').textContent = err.message;
    }
  });
});

// ---------------------------------------------------------------
// TASKS
// ---------------------------------------------------------------
let allTasksCache = [];

async function loadTasksView() {
  populateEmployeeSelects();
  try {
    allTasksCache = await Api.tasks.list();
    renderTasks();
  } catch (err) {
    toast(err.message, 'err');
  }
}

function renderTasks() {
  const filterId = $('#taskEmployeeFilter').value;
  const list = filterId ? allTasksCache.filter(t => String(t.employeeId) === String(filterId)) : allTasksCache;
  const tbody = $('#taskTable tbody');
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="7">No tasks logged yet.</td></tr>`;
    return;
  }
  list.forEach(t => {
    const empName = (State.allEmployeesLite.find(e => String(e.id) === String(t.employeeId)) || {}).name || t.employeeId;
    tbody.innerHTML += `<tr>
      <td class="id-cell">#${t.taskId}</td>
      <td>${esc(t.taskTitle)}</td>
      <td>${esc(empName || '—')}</td>
      <td>${fmtDate(t.assignedDate)}</td>
      <td>${fmtDate(t.dueDate)}</td>
      <td>
        <select class="task-status" data-task="${t.taskId}">
          ${['PENDING', 'IN_PROGRESS', 'COMPLETED'].map(s => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s.replace('_', ' ')}</option>`).join('')}
        </select>
      </td>
      <td><div class="row-actions">
        <button class="btn btn-sm btn-danger" data-del-task="${t.taskId}">Delete</button>
      </div></td>
    </tr>`;
  });
  $$('.task-status', tbody).forEach(sel => sel.addEventListener('change', async () => {
    try {
      await Api.tasks.updateStatus(sel.dataset.task, sel.value);
      toast('Task status updated.', 'ok');
      const t = allTasksCache.find(x => String(x.taskId) === String(sel.dataset.task));
      if (t) t.status = sel.value;
    } catch (err) { toast(err.message, 'err'); }
  }));
  $$('[data-del-task]', tbody).forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Delete this task?')) return;
    try {
      await Api.tasks.remove(b.dataset.delTask);
      toast('Task deleted.', 'ok');
      loadTasksView();
    } catch (err) { toast(err.message, 'err'); }
  }));
}

$('#taskEmployeeFilter').addEventListener('change', renderTasks);

$('#addTaskBtn').addEventListener('click', () => {
  openModal('New task', `
    <form id="taskForm" class="form-grid">
      <label class="full">Title<input type="text" id="tTitle" required></label>
      <label class="full">Description<textarea id="tDesc" rows="3"></textarea></label>
      <label class="full">Assign to
        <select id="tEmp" required><option value="">Select employee…</option>${employeeOptionsHtml()}</select>
      </label>
      <label>Assigned date<input type="date" id="tAssigned" value="${new Date().toISOString().slice(0,10)}"></label>
      <label>Due date<input type="date" id="tDue"></label>
      <div class="full form-actions">
        <button type="button" class="btn" id="taskCancel">Cancel</button>
        <button type="submit" class="btn btn-primary">Create task</button>
      </div>
      <p class="form-msg full" id="taskFormMsg"></p>
    </form>
  `);
  $('#taskCancel').addEventListener('click', closeModal);
  $('#taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dto = {
      taskTitle: $('#tTitle').value.trim(),
      description: $('#tDesc').value.trim() || null,
      employeeId: Number($('#tEmp').value),
      assignedDate: $('#tAssigned').value || null,
      dueDate: $('#tDue').value || null,
      status: 'PENDING',
    };
    try {
      await Api.tasks.create(dto);
      closeModal();
      toast('Task created.', 'ok');
      loadTasksView();
    } catch (err) {
      $('#taskFormMsg').textContent = err.message;
    }
  });
});

// ---------------------------------------------------------------
// BOOT
// ---------------------------------------------------------------
initAuthScreen();
$('#apiBaseUrl').value = Api.getBaseUrl();

// Auto-enter if we already have a session, otherwise show the gate.
if (Api.getToken()) {
  enterApp();
}
