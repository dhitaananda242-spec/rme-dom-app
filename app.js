const STORAGE_KEY = "rme_patients_dom_v1";

const initialPatients = [
  {
    noRm: "RM-2026-001",
    nik: "7317011205980001",
    namaPasien: "Siti Rahmawati",
    tanggalLahir: "1998-05-12",
    jenisKelamin: "Perempuan",
    poli: "Penyakit Dalam",
    statusBerkas: "Lengkap",
    keluhan: "Kontrol rutin hipertensi (I10)",
    extraNotes: ["Tekanan darah 130/85 mmHg"]
  },
  {
    noRm: "RM-2026-002",
    nik: "7317022409950002",
    namaPasien: "Ahmad Fauzi",
    tanggalLahir: "1995-09-24",
    jenisKelamin: "Laki-laki",
    poli: "Casemix / Rawat Jalan",
    statusBerkas: "Perlu Verifikasi",
    keluhan: "Resume medis belum ditandatangani",
    extraNotes: []
  }
];

let patients = loadPatients();

// Referensi elemen DOM
const form = document.getElementById("patientForm");
const editIndexInput = document.getElementById("editIndex");
const tableBody = document.getElementById("patientTableBody");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const dynamicContainer = document.getElementById("dynamicFieldsContainer");
const btnAddExtraField = document.getElementById("btnAddExtraField");
const btnResetForm = document.getElementById("btnResetForm");
const btnQuickAdd = document.getElementById("btnQuickAdd");
const feedbackAlert = document.getElementById("feedbackAlert");
const formTitle = document.getElementById("formTitle");
const modeBadge = document.getElementById("modeBadge");
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

function loadPatients() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialPatients));
    return [...initialPatients];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [...initialPatients];
  }
}

function savePatients() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

function showFeedback(message) {
  feedbackAlert.textContent = message;
  feedbackAlert.classList.remove("hidden");
  setTimeout(() => feedbackAlert.classList.add("hidden"), 3000);
}

// Membuat elemen input catatan dinamis menggunakan DOM API
function createDynamicNoteRow(value = "") {
  const row = document.createElement("div");
  row.className = "dynamic-row";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "extra-note-input";
  input.placeholder = "Catatan tambahan (mis. hasil lab / alergi)";
  input.value = value;

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-danger";
  removeBtn.textContent = "Hapus";
  removeBtn.addEventListener("click", () => row.remove());

  row.append(input, removeBtn);
  dynamicContainer.appendChild(row);
}

function updateDashboardStats() {
  document.getElementById("statTotal").textContent = patients.length;
  document.getElementById("statRajal").textContent = patients.filter(
    (p) => p.poli === "Casemix / Rawat Jalan" || p.poli === "Penyakit Dalam"
  ).length;
  document.getElementById("statLengkap").textContent = patients.filter(
    (p) => p.statusBerkas === "Lengkap"
  ).length;
  document.getElementById("statPending").textContent = patients.filter(
    (p) => p.statusBerkas === "Perlu Verifikasi"
  ).length;
}

function renderTable() {
  const keyword = searchInput.value.trim().toLowerCase();
  const statusFilter = filterStatus.value;

  const filtered = patients.map((patient, idx) => ({ patient, idx })).filter(({ patient }) => {
    const matchText =
      patient.namaPasien.toLowerCase().includes(keyword) ||
      patient.noRm.toLowerCase().includes(keyword);
    const matchStatus = statusFilter === "ALL" || patient.statusBerkas === statusFilter;
    return matchText && matchStatus;
  });

  tableBody.innerHTML = "";

  if (filtered.length === 0) {
    const emptyRow = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "Tidak ada data pasien yang sesuai.";
    emptyRow.appendChild(cell);
    tableBody.appendChild(emptyRow);
    updateDashboardStats();
    return;
  }

  filtered.forEach(({ patient, idx }) => {
    const tr = document.createElement("tr");

    const tdRm = document.createElement("td");
    tdRm.textContent = patient.noRm;

    const tdNama = document.createElement("td");
    tdNama.textContent = patient.namaPasien;

    const tdPoli = document.createElement("td");
    tdPoli.textContent = patient.poli;

    const tdStatus = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `status-pill ${
      patient.statusBerkas === "Lengkap" ? "status-lengkap" : "status-pending"
    }`;
    pill.textContent = patient.statusBerkas;
    tdStatus.appendChild(pill);

    const tdAction = document.createElement("td");
    const actionGroup = document.createElement("div");
    actionGroup.className = "action-group";

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "btn btn-ghost";
    btnEdit.textContent = "Edit";
    btnEdit.addEventListener("click", () => startEdit(idx));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.className = "btn btn-danger";
    btnDelete.textContent = "Hapus";
    btnDelete.addEventListener("click", () => deletePatient(idx));

    actionGroup.append(btnEdit, btnDelete);
    tdAction.appendChild(actionGroup);

    tr.append(tdRm, tdNama, tdPoli, tdStatus, tdAction);
    tableBody.appendChild(tr);
  });

  updateDashboardStats();
}

function startEdit(index) {
  const item = patients[index];
  if (!item) return;

  editIndexInput.value = String(index);
  document.getElementById("noRm").value = item.noRm;
  document.getElementById("nik").value = item.nik;
  document.getElementById("namaPasien").value = item.namaPasien;
  document.getElementById("tanggalLahir").value = item.tanggalLahir;
  document.getElementById("jenisKelamin").value = item.jenisKelamin;
  document.getElementById("poli").value = item.poli;
  document.getElementById("statusBerkas").value = item.statusBerkas;
  document.getElementById("keluhan").value = item.keluhan || "";

  dynamicContainer.innerHTML = "";
  (item.extraNotes || []).forEach((note) => createDynamicNoteRow(note));

  formTitle.textContent = "Edit Data Pasien";
  modeBadge.textContent = "Mode Edit";
  document.getElementById("noRm").focus();
}

function deletePatient(index) {
  const target = patients[index];
  if (!target) return;
  patients.splice(index, 1);
  savePatients();
  renderTable();
  showFeedback(`Data pasien "${target.namaPasien}" berhasil dihapus.`);
}

function resetForm() {
  form.reset();
  editIndexInput.value = "-1";
  dynamicContainer.innerHTML = "";
  formTitle.textContent = "Formulir Input Data Pasien";
  modeBadge.textContent = "Mode Tambah";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const noRm = document.getElementById("noRm").value.trim();
  const nik = document.getElementById("nik").value.trim();
  const namaPasien = document.getElementById("namaPasien").value.trim();
  const tanggalLahir = document.getElementById("tanggalLahir").value;
  const jenisKelamin = document.getElementById("jenisKelamin").value;
  const poli = document.getElementById("poli").value;
  const statusBerkas = document.getElementById("statusBerkas").value;
  const keluhan = document.getElementById("keluhan").value.trim();

  if (!noRm || !nik || !namaPasien || !tanggalLahir || !jenisKelamin || !poli) {
    showFeedback("Mohon lengkapi semua field wajib (*).");
    return;
  }

  const extraNotes = Array.from(document.querySelectorAll(".extra-note-input"))
    .map((el) => el.value.trim())
    .filter(Boolean);

  const payload = {
    noRm,
    nik,
    namaPasien,
    tanggalLahir,
    jenisKelamin,
    poli,
    statusBerkas,
    keluhan,
    extraNotes
  };

  const editIdx = Number(editIndexInput.value);
  if (editIdx >= 0) {
    patients[editIdx] = payload;
    showFeedback(`Data pasien "${namaPasien}" berhasil diperbarui.`);
  } else {
    patients.unshift(payload);
    showFeedback(`Data pasien "${namaPasien}" berhasil ditambahkan.`);
  }

  savePatients();
  resetForm();
  renderTable();
});

btnAddExtraField.addEventListener("click", () => createDynamicNoteRow());
btnResetForm.addEventListener("click", resetForm);
btnQuickAdd.addEventListener("click", () => {
  resetForm();
  document.getElementById("noRm").focus();
});

searchInput.addEventListener("input", renderTable);
filterStatus.addEventListener("change", renderTable);

// Navigasi & toggle sidebar mobile
menuToggle.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const targetId = btn.dataset.target;
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    sidebar.classList.remove("open");
  });
});

// Render awal
renderTable();