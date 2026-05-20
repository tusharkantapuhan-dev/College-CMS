// script.js - Professional Student CMS with Dashboard Pie Chart

// ==================== DATA MODELS ====================
let students = [
  { id: 1, name: "Emma Johnson", deptId: 1, attendanceRecords: [true, true, false, true, true, true, false, true] },
  { id: 2, name: "Liam Smith", deptId: 2, attendanceRecords: [true, true, true, true, false, true, true, false] },
  { id: 3, name: "Sophia Williams", deptId: 1, attendanceRecords: [true, false, true, false, true, true, false, false] },
  { id: 4, name: "Noah Brown", deptId: 3, attendanceRecords: [true, true, true, true, true, true, true, true] },
  { id: 5, name: "Isabella Jones", deptId: 2, attendanceRecords: [false, true, false, true, true, false, true, false] },
  { id: 6, name: "Mason Garcia", deptId: 1, attendanceRecords: [true, true, true, false, true, true, true, true] },
  { id: 7, name: "Olivia Martinez", deptId: 3, attendanceRecords: [true, false, true, true, false, true, false, true] }
];

let departments = [
  { id: 1, name: "Computer Science", head: "Dr. Alan Turing" },
  { id: 2, name: "Business Administration", head: "Prof. Peter Drucker" },
  { id: 3, name: "Electrical Engineering", head: "Dr. Nikola Tesla" }
];

let settings = {
  emailNotif: true,
  darkMode: false,
  autoBackup: true
};

let pieChartInstance = null;

// ==================== HELPER FUNCTIONS ====================
function updateDeptStudentCounts() {
  departments.forEach(dept => {
    dept.studentCount = students.filter(s => s.deptId === dept.id).length;
  });
}

function getAttendancePercentage(student) {
  if (!student.attendanceRecords.length) return 0;
  let present = student.attendanceRecords.filter(r => r === true).length;
  return Math.round((present / student.attendanceRecords.length) * 100);
}

function getPresentTodayCount() {
  // Simulate "today" as the most recent record (last element in array)
  let presentToday = 0;
  students.forEach(s => {
    if (s.attendanceRecords.length > 0 && s.attendanceRecords[s.attendanceRecords.length - 1] === true) {
      presentToday++;
    }
  });
  return presentToday;
}

function getAvgAttendanceOverall() {
  if (students.length === 0) return 0;
  let sum = students.reduce((acc, s) => acc + getAttendancePercentage(s), 0);
  return Math.round(sum / students.length);
}

function getDepartmentStatsForChart() {
  return departments.map(dept => ({
    name: dept.name,
    count: students.filter(s => s.deptId === dept.id).length
  }));
}

// ==================== RENDER PIE CHART ====================
function renderPieChart() {
  const ctx = document.getElementById('deptPieChart').getContext('2d');
  const stats = getDepartmentStatsForChart();
  const labels = stats.map(s => s.name);
  const data = stats.map(s => s.count);
  
  if (pieChartInstance) {
    pieChartInstance.destroy();
  }
  
  pieChartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec489a'],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { font: { size: 11, family: 'Inter' }, boxWidth: 10 }
        },
        tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw} students` } }
      }
    }
  });
}

// ==================== RENDER FUNCTIONS ====================
function renderDashboard() {
  document.getElementById("totalStudents").innerText = students.length;
  document.getElementById("totalDepts").innerText = departments.length;
  document.getElementById("avgAttendance").innerText = getAvgAttendanceOverall() + "%";
  document.getElementById("presentToday").innerText = getPresentTodayCount();
  
  let tbody = document.getElementById("dashboardStudentList");
  tbody.innerHTML = "";
  let recentStudents = [...students].slice(0, 5);
  recentStudents.forEach(s => {
    let percent = getAttendancePercentage(s);
    let deptName = departments.find(d => d.id === s.deptId)?.name || "Unknown";
    let row = `<tr><td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(deptName)}</td><td>${percent}%</td></tr>`;
    tbody.insertAdjacentHTML('beforeend', row);
  });
  
  renderPieChart();
}

function renderDepartments() {
  let tbody = document.getElementById("deptTableBody");
  tbody.innerHTML = "";
  departments.forEach(dept => {
    let studentCount = students.filter(s => s.deptId === dept.id).length;
    let row = `
      <tr>
        <td>DEPT-${dept.id}</td>
        <td><i class="fas fa-building"></i> ${escapeHtml(dept.name)}</td>
        <td>${escapeHtml(dept.head)}</td>
        <td><span class="badge-success">${studentCount} students</span></td>
        <td><button class="btn-small delete-dept" data-id="${dept.id}"><i class="fas fa-trash-alt"></i> Delete</button></td>
      </tr>
    `;
    tbody.insertAdjacentHTML('beforeend', row);
  });
  
  document.querySelectorAll('.delete-dept').forEach(btn => {
    btn.addEventListener('click', (e) => {
      let id = parseInt(btn.dataset.id);
      let hasStudents = students.some(s => s.deptId === id);
      if (hasStudents) {
        alert("Cannot delete department: students are enrolled. Reassign or delete students first.");
        return;
      }
      departments = departments.filter(d => d.id !== id);
      updateDeptStudentCounts();
      renderDepartments();
      renderDashboard();
      renderAttendance();
      populateDropdowns();
    });
  });
}

function renderAttendance() {
  let filterDept = document.getElementById("attendanceDeptFilter").value;
  let filteredStudents = students.filter(s => filterDept === "all" || s.deptId == filterDept);
  let tbody = document.getElementById("attendanceTableBody");
  tbody.innerHTML = "";
  
  filteredStudents.forEach(s => {
    let deptName = departments.find(d => d.id === s.deptId)?.name || "N/A";
    let percent = getAttendancePercentage(s);
    let presentCount = s.attendanceRecords.filter(r => r === true).length;
    let totalDays = s.attendanceRecords.length;
    let row = `
      <tr>
        <td>#${s.id}</td>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>${escapeHtml(deptName)}</td>
        <td><strong>${percent}%</strong></td>
        <td>${presentCount}/${totalDays}</td>
        <td><button class="btn-small toggle-attend" data-id="${s.id}"><i class="fas fa-check-circle"></i> Mark Present</button></td>
      </tr>
    `;
    tbody.insertAdjacentHTML('beforeend', row);
  });
  
  document.querySelectorAll('.toggle-attend').forEach(btn => {
    btn.addEventListener('click', (e) => {
      let sid = parseInt(btn.dataset.id);
      let student = students.find(st => st.id === sid);
      if (student) {
        student.attendanceRecords.push(true);
        if (student.attendanceRecords.length > 30) student.attendanceRecords.shift();
        renderAttendance();
        renderDashboard();
        showToast("Attendance marked for today", "success");
      }
    });
  });
}

function renderSettings() {
  document.getElementById("emailNotifToggle").checked = settings.emailNotif;
  document.getElementById("darkModeToggle").checked = settings.darkMode;
  document.getElementById("autoBackupToggle").checked = settings.autoBackup;
  
  if (settings.darkMode) {
    document.body.style.backgroundColor = "#0a0c15";
    document.querySelector(".main").style.background = "#111827";
  } else {
    document.body.style.backgroundColor = "#f0f2f8";
    document.querySelector(".main").style.background = "#f8fafc";
  }
}

// ==================== CRUD OPERATIONS ====================
function addStudent(name, deptId) {
  if (!name.trim()) { alert("Student name required"); return false; }
  let newId = students.length ? Math.max(...students.map(s => s.id)) + 1 : 8;
  let newStudent = {
    id: newId,
    name: name.trim(),
    deptId: parseInt(deptId),
    attendanceRecords: [true, true, false] // initial 3 days with 2 present
  };
  students.push(newStudent);
  updateDeptStudentCounts();
  renderAll();
  return true;
}

function addDepartment(name, head) {
  if (!name.trim() || !head.trim()) { alert("All fields required"); return false; }
  let newId = departments.length ? Math.max(...departments.map(d => d.id)) + 1 : 4;
  departments.push({ id: newId, name: name.trim(), head: head.trim() });
  updateDeptStudentCounts();
  renderAll();
  populateDropdowns();
  return true;
}

function deleteStudentById(studentId) {
  students = students.filter(s => s.id !== studentId);
  updateDeptStudentCounts();
  renderAll();
  showToast("Student removed", "info");
}

function markBulkPresent() {
  let filterDept = document.getElementById("attendanceDeptFilter").value;
  let targetStudents = students.filter(s => filterDept === "all" || s.deptId == filterDept);
  targetStudents.forEach(s => {
    s.attendanceRecords.push(true);
    if (s.attendanceRecords.length > 30) s.attendanceRecords.shift();
  });
  renderAttendance();
  renderDashboard();
  showToast(`✅ Marked present for ${targetStudents.length} students`, "success");
}

function markBulkAbsent() {
  let filterDept = document.getElementById("attendanceDeptFilter").value;
  let targetStudents = students.filter(s => filterDept === "all" || s.deptId == filterDept);
  targetStudents.forEach(s => {
    s.attendanceRecords.push(false);
    if (s.attendanceRecords.length > 30) s.attendanceRecords.shift();
  });
  renderAttendance();
  renderDashboard();
  showToast(`⚠️ Marked absent for ${targetStudents.length} students`, "warning");
}

function resetDemoData() {
  students = [
    { id: 1, name: "Emma Johnson", deptId: 1, attendanceRecords: [true, true, false, true, true, true, false, true] },
    { id: 2, name: "Liam Smith", deptId: 2, attendanceRecords: [true, true, true, true, false, true, true, false] },
    { id: 3, name: "Sophia Williams", deptId: 1, attendanceRecords: [true, false, true, false, true, true, false, false] },
    { id: 4, name: "Noah Brown", deptId: 3, attendanceRecords: [true, true, true, true, true, true, true, true] },
    { id: 5, name: "Isabella Jones", deptId: 2, attendanceRecords: [false, true, false, true, true, false, true, false] },
    { id: 6, name: "Mason Garcia", deptId: 1, attendanceRecords: [true, true, true, false, true, true, true, true] },
    { id: 7, name: "Olivia Martinez", deptId: 3, attendanceRecords: [true, false, true, true, false, true, false, true] }
  ];
  departments = [
    { id: 1, name: "Computer Science", head: "Dr. Alan Turing" },
    { id: 2, name: "Business Administration", head: "Prof. Peter Drucker" },
    { id: 3, name: "Electrical Engineering", head: "Dr. Nikola Tesla" }
  ];
  updateDeptStudentCounts();
  renderAll();
  populateDropdowns();
  showToast("All demo data has been reset", "success");
}

// ==================== UI HELPERS ====================
function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

function showToast(message, type = "info") {
  let toast = document.createElement("div");
  toast.className = `toast-notification ${type}`;
  toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> ${message}`;
  toast.style.position = "fixed";
  toast.style.bottom = "24px";
  toast.style.right = "24px";
  toast.style.backgroundColor = type === "success" ? "#10b981" : "#3b82f6";
  toast.style.color = "white";
  toast.style.padding = "12px 20px";
  toast.style.borderRadius = "40px";
  toast.style.fontSize = "0.85rem";
  toast.style.fontWeight = "500";
  toast.style.boxShadow = "0 8px 20px rgba(0,0,0,0.15)";
  toast.style.zIndex = "9999";
  toast.style.fontFamily = "Inter, sans-serif";
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function populateDropdowns() {
  let studentDeptSelect = document.getElementById("studentDept");
  let attendanceFilter = document.getElementById("attendanceDeptFilter");
  
  if (studentDeptSelect) {
    studentDeptSelect.innerHTML = "";
    departments.forEach(d => {
      let opt = document.createElement("option");
      opt.value = d.id;
      opt.innerText = d.name;
      studentDeptSelect.appendChild(opt);
    });
  }
  
  if (attendanceFilter) {
    let currentVal = attendanceFilter.value;
    attendanceFilter.innerHTML = '<option value="all">📌 All Departments</option>';
    departments.forEach(d => {
      let opt = document.createElement("option");
      opt.value = d.id;
      opt.innerText = d.name;
      attendanceFilter.appendChild(opt);
    });
    if (currentVal && currentVal !== "all" && departments.some(d => d.id == currentVal)) {
      attendanceFilter.value = currentVal;
    } else {
      attendanceFilter.value = "all";
    }
  }
}

function renderAll() {
  renderDashboard();
  renderDepartments();
  renderAttendance();
  renderSettings();
}

// ==================== TAB NAVIGATION ====================
function switchTab(tabId) {
  document.querySelectorAll('.content-panel').forEach(panel => panel.classList.remove('active-panel'));
  document.getElementById(`${tabId}Panel`).classList.add('active-panel');
  
  const titles = {
    dashboard: { title: "Dashboard", desc: "Analytics, pie chart & student insights" },
    department: { title: "Department Management", desc: "Manage academic departments" },
    attendance: { title: "Attendance Tracker", desc: "Record and monitor student attendance" },
    settings: { title: "System Settings", desc: "Customize application preferences" }
  };
  
  document.querySelector(".page-title h1").innerText = titles[tabId].title;
  document.querySelector(".page-title p").innerText = titles[tabId].desc;
  
  if (tabId === 'attendance') renderAttendance();
  if (tabId === 'department') renderDepartments();
  if (tabId === 'dashboard') renderDashboard();
}

// ==================== EVENT LISTENERS & MODALS ====================
document.addEventListener('DOMContentLoaded', () => {
  updateDeptStudentCounts();
  populateDropdowns();
  renderAll();
  switchTab('dashboard');
  
  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      let tab = item.dataset.tab;
      switchTab(tab);
    });
  });
  
  // Add Student button (dynamic inject in dashboard)
  const addStudentBtn = document.createElement('button');
  addStudentBtn.className = "btn-primary";
  addStudentBtn.id = "addStudentBtnHeader";
  addStudentBtn.innerHTML = '<i class="fas fa-user-plus"></i> Add Student';
  document.querySelector(".stats-grid").after(addStudentBtn);
  addStudentBtn.style.marginBottom = "24px";
  
  // Modals
  const studentModal = document.getElementById("studentModal");
  const deptModal = document.getElementById("deptModal");
  
  addStudentBtn.addEventListener('click', () => studentModal.style.display = "flex");
  document.getElementById("addDeptBtn").addEventListener('click', () => deptModal.style.display = "flex");
  
  document.getElementById("closeModalBtn").addEventListener('click', () => studentModal.style.display = "none");
  document.getElementById("closeDeptModalBtn").addEventListener('click', () => deptModal.style.display = "none");
  
  document.getElementById("saveStudentBtn").addEventListener('click', () => {
    let name = document.getElementById("studentName").value;
    let dept = document.getElementById("studentDept").value;
    if (addStudent(name, dept)) {
      studentModal.style.display = "none";
      document.getElementById("studentName").value = "";
    }
  });
  
  document.getElementById("saveDeptBtn").addEventListener('click', () => {
    let dname = document.getElementById("deptName").value;
    let head = document.getElementById("deptHead").value;
    if (addDepartment(dname, head)) {
      deptModal.style.display = "none";
      document.getElementById("deptName").value = "";
      document.getElementById("deptHead").value = "";
    }
  });
  
  // Attendance actions
  document.getElementById("markAttendanceBtn").addEventListener('click', markBulkPresent);
  document.getElementById("bulkAbsentBtn").addEventListener('click', markBulkAbsent);
  document.getElementById("attendanceDeptFilter").addEventListener('change', () => renderAttendance());
  document.getElementById("resetDataBtn").addEventListener('click', resetDemoData);
  
  // Settings toggles
  document.getElementById("emailNotifToggle").addEventListener('change', (e) => settings.emailNotif = e.target.checked);
  document.getElementById("darkModeToggle").addEventListener('change', (e) => {
    settings.darkMode = e.target.checked;
    renderSettings();
  });
  document.getElementById("autoBackupToggle").addEventListener('change', (e) => settings.autoBackup = e.target.checked);
  
  // Click outside modals
  window.addEventListener('click', (e) => {
    if (e.target === studentModal) studentModal.style.display = "none";
    if (e.target === deptModal) deptModal.style.display = "none";
  });
});

// Add delete student option in attendance table? optional quick remove
// We'll also add a helper to remove individual student via small button (optional panel)
// But for completeness, we add a context menu? Not needed but professional extra:
setTimeout(() => {
  // Add mini delete button column for extreme pro feature (optional)
  let style = document.createElement('style');
  style.textContent = `.btn-small { background: #eef2ff; color: #1e293b; padding: 5px 12px; border-radius: 30px; font-size: 0.7rem; border: none; cursor: pointer; transition: 0.2s; } .btn-small:hover { background: #cbd5e1; } .toast-notification { animation: slideIn 0.2s ease; } @keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }`;
  document.head.appendChild(style);
}, 100);