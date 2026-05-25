import { dom, studentFields } from "./dom.js";
import { showSection, setActiveMenu } from "./navigation.js";
import { getAppointments, getPatients, saveAppointments, savePatients } from "./storage.js";
import { createWhatsAppLink, formatDate, formatWhatsapp, renderStatusDot, sanitizeText } from "./utils.js";

const dayTables = [
  { id: "mondayTable", day: "Segunda" },
  { id: "tuesdayTable", day: "Terça" },
  { id: "wednesdayTable", day: "Quarta" },
  { id: "thursdayTable", day: "Quinta" },
  { id: "fridayTable", day: "Sexta" },
];

const fullDayNames = {
  Segunda: "Segunda-feira",
  Terça: "Terça-feira",
  Quarta: "Quarta-feira",
  Quinta: "Quinta-feira",
  Sexta: "Sexta-feira",
};

let queueUrgencyFilter = "";

function normalizeName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function removeAppointmentsByPatient(patient) {
  const targetName = normalizeName(patient.name);
  saveAppointments(
    getAppointments().filter((appointment) => {
      const matchesPatientId = appointment.patientId && appointment.patientId === patient.id;
      const matchesPatientName = normalizeName(appointment.patient) === targetName;

      return !matchesPatientId && !matchesPatientName;
    })
  );
}

function findAppointmentForPatient(patient) {
  const targetName = normalizeName(patient.name);
  return getAppointments().find((appointment) => {
    const matchesPatient = appointment.patientId
      ? appointment.patientId === patient.id
      : normalizeName(appointment.patient) === targetName;

    return matchesPatient && appointment.day && appointment.time && appointment.type;
  });
}

function formatBirthDate(value) {
  return value ? formatDate(value) : "Não informado";
}

function getStudentDetails(patient) {
  if (patient.student !== "Sim") return "Não se aplica";

  const details = [
    patient.studentCourse ? `Curso: ${patient.studentCourse}` : "",
    patient.studentShift ? `Turno: ${patient.studentShift}` : "",
    patient.studentClass ? `Turma: ${patient.studentClass}` : "",
    patient.studentPeriod ? `Período: ${patient.studentPeriod}` : "",
    patient.studentRoom ? `Sala: ${patient.studentRoom}` : "",
  ].filter(Boolean);

  return details.length ? details.join(" • ") : "Aluno sem dados acadêmicos preenchidos.";
}

function addHistoryRecord(patient, type, reason, date, signedBy = "") {
  return [
    ...(patient.archiveRecords || []),
    {
      id: crypto.randomUUID(),
      type,
      reason,
      date,
      signedBy,
    },
  ];
}

export function setTodayDate() {
  dom.registrationDate.value = new Date().toISOString().split("T")[0];
}

export function toggleStudentFields() {
  const enabled = dom.isStudent.value === "Sim";

  studentFields.forEach((field) => {
    field.disabled = !enabled;
    field.required = false;
    field.closest(".student-field")?.classList.toggle("hidden", !enabled);

    if (!enabled) {
      field.value = "";
    }
  });
}

export function handleOriginChange() {
  if (dom.origin.value === "Clínica-escola") {
    dom.urgent.value = "Sim";
  }
}

export function setQueueUrgencyFilter(value) {
  queueUrgencyFilter = value;

  dom.queueUrgencyButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === value);
  });

  renderQueue();
}

export function getPreferredTimes() {
  return Array.from(document.querySelectorAll('input[name="preferredTime"]:checked')).map((item) => item.value);
}

export function setPreferredTimes(times) {
  document.querySelectorAll('input[name="preferredTime"]').forEach((item) => {
    item.checked = times.includes(item.value);
  });
}

export function renderQueue() {
  const searchTerm = dom.searchQueueInput.value.toLowerCase().trim();
  const selectedOrigin = dom.originFilter.value;

  const filteredPatients = getPatients()
    .filter((patient) => {
      const matchesName = patient.name.toLowerCase().includes(searchTerm);
      const matchesStatus = patient.status === "Em espera";
      const matchesUrgency = queueUrgencyFilter ? patient.urgent === queueUrgencyFilter : true;
      const matchesOrigin = selectedOrigin ? patient.origin === selectedOrigin : true;

      return matchesName && matchesStatus && matchesUrgency && matchesOrigin;
    })
    .sort((a, b) => {
      if (a.urgent === "Sim" && b.urgent !== "Sim") return -1;
      if (a.urgent !== "Sim" && b.urgent === "Sim") return 1;

      return new Date(a.registrationDate) - new Date(b.registrationDate);
    });

  dom.queueTable.innerHTML = "";

  if (filteredPatients.length === 0) {
    dom.queueTable.innerHTML = `<tr><td colspan="6">Nenhum paciente na fila de espera.</td></tr>`;
    return;
  }

  filteredPatients.forEach((patient) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>
        <button class="patient-link" data-action="show-patient-profile" data-patient-id="${patient.id}">
          <strong>${patient.name}</strong>
        </button>
      </td>
      <td>${renderStatusDot(patient.status)} ${patient.status}<br><small>${renderUrgencyStatus(patient.urgent)}</small></td>
      <td>
        ${
          patient.whatsapp
            ? `<a class="whatsapp-link" href="${createWhatsAppLink(patient.whatsapp)}" target="_blank" rel="noreferrer">${patient.whatsapp}</a>`
            : "Não informado"
        }
      </td>
      <td>${patient.age}</td>
      <td>${patient.origin}</td>
      <td>${formatDate(patient.registrationDate)}</td>
    `;

    dom.queueTable.appendChild(row);
  });
}

function renderUrgencyStatus(urgent) {
  const isUrgent = urgent === "Sim";
  const label = isUrgent ? "Urgente" : "Não urgente";
  const className = isUrgent ? "urgency-status-urgent" : "urgency-status-normal";

  return `<span class="urgency-status ${className}"><span aria-hidden="true"></span>${label}</span>`;
}

export function renderPatientsByDay() {
  const scheduledPatients = getPatients().filter((patient) => patient.status === "Paciente");
  const allPatientsTable = document.getElementById("allPatientsTable");

  allPatientsTable.innerHTML = "";

  if (scheduledPatients.length === 0) {
    allPatientsTable.innerHTML = `<tr><td colspan="4">Nenhum paciente agendado.</td></tr>`;
  } else {
    scheduledPatients.forEach((patient) => {
      const appointment = findAppointmentForPatient(patient);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><button class="patient-link" data-action="show-patient-profile" data-patient-id="${patient.id}">${patient.name}</button></td>
        <td>${appointment ? `${fullDayNames[appointment.day] || appointment.day} às ${appointment.time}` : "Sem horário ativo"}</td>
        <td>Faltas: ${patient.absences || 0}/3</td>
        <td>${patient.origin}</td>
      `;
      allPatientsTable.appendChild(row);
    });
  }

  dayTables.forEach(({ id, day }) => {
    const tableElement = document.getElementById(id);
    const dayPatients = scheduledPatients.filter((patient) => {
      const appointment = findAppointmentForPatient(patient);
      return appointment?.day === day;
    });

    tableElement.innerHTML = "";

    if (dayPatients.length === 0) {
      tableElement.innerHTML = `<tr><td colspan="3">Nenhum paciente para ${fullDayNames[day]}.</td></tr>`;
      return;
    }

    dayPatients.forEach((patient) => {
      const appointment = findAppointmentForPatient(patient);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><button class="patient-link patient-link-blue" data-action="show-patient-profile" data-patient-id="${patient.id}">${patient.name}</button></td>
        <td>${appointment?.time || "-"}</td>
        <td>Faltas: ${patient.absences || 0}/3</td>
      `;
      tableElement.appendChild(row);
    });
  });
}

export function renderArchives() {
  const archivedPatients = getPatients().filter((patient) => {
    return patient.status === "Arquivado" || patient.status === "Cancelado";
  });

  dom.archivesTable.innerHTML = "";

  if (archivedPatients.length === 0) {
    dom.archivesTable.innerHTML = `<tr><td colspan="5">Nenhum paciente arquivado.</td></tr>`;
    return;
  }

  archivedPatients.forEach((patient) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><button class="patient-link" data-action="show-archived-profile" data-patient-id="${patient.id}">${patient.name}</button></td>
      <td>${patient.archiveReason || (patient.status === "Cancelado" ? "Cancelou" : "Arquivado")}</td>
      <td>${patient.origin}</td>
      <td>${patient.archivedBy || "Não informado"}</td>
      <td>${formatDate((patient.archivedAt || patient.statusUpdatedAt || patient.registrationDate).split("T")[0])}</td>
    `;
    dom.archivesTable.appendChild(row);
  });
}

export function showPatientProfile(id) {
  const patient = getPatients().find((item) => item.id === id);

  if (!patient) return;

  renderProfile(patient, false);

  const isWaiting = patient.status === "Em espera";
  const isPatient = patient.status === "Paciente";
  const isArchived = patient.status === "Arquivado" || patient.status === "Cancelado";

  dom.editPatientBtn.classList.toggle("hidden", isArchived);
  dom.schedulePatientBtn.classList.toggle("hidden", !isWaiting);
  dom.notConfirmedBtn.classList.toggle("hidden", !isWaiting);
  dom.noResponseBtn.classList.toggle("hidden", !isWaiting);
  dom.patientAbsenceBtn.classList.toggle("hidden", !isPatient || (patient.absences || 0) >= 3);
  dom.cancelPatientBtn.classList.toggle("hidden", !isPatient);

  showSection("patientProfileSection");
}

function renderProfile(patient, readOnly) {
  dom.profileName.textContent = patient.name;
  dom.profileName.dataset.patientId = patient.id;
  dom.profileStatusText.innerHTML = `${renderStatusDot(patient.status)} ${patient.status}${
    patient.contactStatus ? ` • ${patient.contactStatus}` : ""
  }`;
  dom.profileWhatsapp.textContent = patient.whatsapp || "Não informado";
  dom.profileAge.textContent = patient.age;
  dom.profileBirthDate.textContent = formatBirthDate(patient.birthDate);
  dom.profileOrigin.textContent = patient.origin;
  dom.profileUrgent.textContent = patient.urgent === "Sim" ? "Sim" : "Não";
  dom.profileStudent.textContent = patient.student === "Sim" ? "Sim" : "Não";
  dom.profileStudentDetails.textContent = getStudentDetails(patient);
  dom.profilePreferred.textContent = `${patient.bestDay || "-"} ${Array.isArray(patient.preferredTimes) ? patient.preferredTimes.join(", ") : ""}`;
  dom.profileAbsences.textContent = `${patient.absences || 0}/3`;
  dom.profileRegistrationDate.textContent = formatDate(patient.registrationDate);
  dom.profileUpdatedAt.textContent = formatDate((patient.updatedAt || patient.createdAt || patient.registrationDate).split("T")[0]);
  dom.profileDescription.textContent = patient.description || "Sem observações";
  renderAbsenceList(patient.absenceRecords || []);
  renderArchiveList(patient.archiveRecords || [], patient.archiveReason);

  if (readOnly) {
    dom.editPatientBtn.classList.add("hidden");
    dom.schedulePatientBtn.classList.add("hidden");
    dom.notConfirmedBtn.classList.add("hidden");
    dom.noResponseBtn.classList.add("hidden");
    dom.patientAbsenceBtn.classList.add("hidden");
    dom.cancelPatientBtn.classList.add("hidden");
  }
}

function renderAbsenceList(absenceRecords) {
  dom.profileAbsenceList.innerHTML = "";

  if (absenceRecords.length === 0) {
    dom.profileAbsenceList.innerHTML = `<li>Nenhuma falta registrada.</li>`;
    return;
  }

  absenceRecords.forEach((absence) => {
    const item = document.createElement("li");
    const date = document.createElement("strong");
    const absenceDate = absence.date ? formatDate(absence.date.split("T")[0]) : "Data não informada";
    date.textContent = absenceDate;
    item.append(date, ` - ${absence.reason || "Sem justificativa"}`);
    dom.profileAbsenceList.appendChild(item);
  });
}

function renderArchiveList(records, fallbackReason) {
  dom.profileArchiveList.innerHTML = "";

  if (records.length === 0 && !fallbackReason) {
    dom.profileArchiveList.innerHTML = `<li>Nenhum registro.</li>`;
    return;
  }

  records.forEach((record) => {
    const item = document.createElement("li");
    const date = document.createElement("strong");
    const recordDate = record.date ? formatDate(record.date.split("T")[0]) : "Data não informada";
    date.textContent = recordDate;
    item.append(date, ` - ${record.type}: ${record.reason}`);
    if (record.signedBy) {
      item.append(` • Assinado por: ${record.signedBy}`);
    }
    dom.profileArchiveList.appendChild(item);
  });

  if (records.length === 0 && fallbackReason) {
    const item = document.createElement("li");
    item.textContent = fallbackReason;
    dom.profileArchiveList.appendChild(item);
  }
}

export function showArchivedProfile(id) {
  const patient = getPatients().find((item) => item.id === id);

  if (!patient) return;

  renderProfile(patient, true);
  dom.archivesTableContainer.classList.add("hidden");
  showSection("patientProfileSection");
}

export function closeArchivedProfile() {
  dom.archivesTableContainer.classList.remove("hidden");
  dom.archivedProfileSection.classList.add("hidden");
}

export function savePatientFromForm() {
  const patients = getPatients();
  const preferredTimes = getPreferredTimes();

  if (preferredTimes.length === 0) {
    alert("Selecione pelo menos um melhor horário: manhã, tarde ou noite.");
    return;
  }

  const now = new Date().toISOString();
  const currentPatient = patients.find((patient) => patient.id === dom.editingId.value);
  const patientData = {
    id: dom.editingId.value || crypto.randomUUID(),
    name: sanitizeText(dom.patientName.value, 120),
    whatsapp: sanitizeText(dom.patientWhatsapp.value, 20),
    age: Number(dom.patientAge.value),
    birthDate: dom.patientBirthDate.value,
    student: dom.isStudent.value,
    studentCourse: dom.isStudent.value === "Sim" ? sanitizeText(dom.studentCourse.value, 80) : "",
    studentShift: dom.isStudent.value === "Sim" ? dom.studentShift.value : "",
    studentClass: dom.isStudent.value === "Sim" ? sanitizeText(dom.studentClass.value, 40) : "",
    studentPeriod: dom.isStudent.value === "Sim" ? sanitizeText(dom.studentPeriod.value, 40) : "",
    studentRoom: dom.isStudent.value === "Sim" ? sanitizeText(dom.studentRoom.value, 40) : "",
    origin: dom.origin.value,
    registrationDate: dom.registrationDate.value,
    urgent: dom.origin.value === "Clínica-escola" ? "Sim" : dom.urgent.value,
    bestDay: dom.bestDay.value,
    preferredTimes,
    description: sanitizeText(dom.description.value, 1000),
    status: currentPatient?.status || "Em espera",
    contactStatus: currentPatient?.contactStatus || "",
    archiveReason: currentPatient?.archiveReason || "",
    archivedAt: currentPatient?.archivedAt || "",
    archivedBy: currentPatient?.archivedBy || "",
    archiveRecords: currentPatient?.archiveRecords || [],
    absences: currentPatient?.absences || 0,
    absenceRecords: currentPatient?.absenceRecords || [],
    statusUpdatedAt: currentPatient?.statusUpdatedAt || now,
    createdAt: currentPatient?.createdAt || now,
    updatedAt: now,
  };

  if (dom.editingId.value) {
    savePatients(patients.map((patient) => (patient.id === dom.editingId.value ? patientData : patient)));
  } else {
    savePatients([...patients, patientData]);
  }

  resetPatientForm();
  showSection("queueSection");
  setActiveMenu("queueSection");
  renderAllPatients();
}

export function editPatient(id = dom.profileName.dataset.patientId) {
  const patient = getPatients().find((item) => item.id === id);

  if (!patient) return;

  dom.editingId.value = patient.id;
  dom.patientName.value = patient.name;
  dom.patientAge.value = patient.age;
  dom.patientBirthDate.value = patient.birthDate || "";
  dom.isStudent.value = patient.student || "Não";
  dom.studentCourse.value = patient.studentCourse || "";
  dom.studentShift.value = patient.studentShift || "";
  dom.studentClass.value = patient.studentClass || "";
  dom.studentPeriod.value = patient.studentPeriod || "";
  dom.studentRoom.value = patient.studentRoom || "";
  dom.origin.value = patient.origin;
  dom.registrationDate.value = patient.registrationDate;
  dom.urgent.value = patient.urgent;
  dom.bestDay.value = patient.bestDay || "";
  dom.description.value = patient.description;
  dom.patientWhatsapp.value = patient.whatsapp || "";
  setPreferredTimes(patient.preferredTimes || []);
  toggleStudentFields();

  dom.formTitle.textContent = "Editar Cadastro";
  dom.cancelEditBtn.classList.remove("hidden");

  showSection("registerSection");
  setActiveMenu("registerSection");
}

export function resetPatientForm() {
  dom.patientForm.reset();
  dom.editingId.value = "";
  dom.formTitle.textContent = "Novo Cadastro";
  dom.cancelEditBtn.classList.add("hidden");
  setTodayDate();
  setPreferredTimes([]);
  toggleStudentFields();
}

export function showNotConfirmedModal(reason = "Não confirmou") {
  dom.notConfirmedModal.dataset.reason = reason;
  dom.notConfirmedTitle.textContent = reason === "Não respondeu" ? "Marcar como Não Respondeu?" : "Marcar como Não Confirmado?";
  dom.notConfirmedReason.value = "";
  dom.notConfirmedSignature.value = "";
  dom.notConfirmedModal.classList.remove("hidden");
  dom.notConfirmedReason.focus();
}

export function closeNotConfirmedModal() {
  delete dom.notConfirmedModal.dataset.reason;
  dom.notConfirmedModal.classList.add("hidden");
  dom.notConfirmedReason.value = "";
  dom.notConfirmedSignature.value = "";
}

export function markAsNotConfirmed() {
  const id = dom.profileName.dataset.patientId;
  const baseReason = dom.notConfirmedModal.dataset.reason || "Não confirmou";
  const detail = dom.notConfirmedReason.value.trim();
  const signedBy = dom.notConfirmedSignature.value.trim();

  if (!id) return;

  if (!signedBy) {
    alert("Informe a assinatura de quem arquivou.");
    return;
  }

  archivePatient(id, detail ? `${baseReason}: ${detail}` : baseReason, "Arquivado", signedBy);
  closeNotConfirmedModal();
  dom.archivesTableContainer.classList.remove("hidden");
  showSection("archivesSection");
  setActiveMenu("archivesSection");
}

export function markAsNoResponse() {
  showNotConfirmedModal("Não respondeu");
}

export function showCancelPatientModal() {
  dom.cancelPatientReason.value = "";
  dom.cancelPatientSignature.value = "";
  dom.cancelPatientModal.classList.remove("hidden");
  dom.cancelPatientReason.focus();
}

export function closeCancelPatientModal() {
  dom.cancelPatientModal.classList.add("hidden");
  dom.cancelPatientReason.value = "";
  dom.cancelPatientSignature.value = "";
}

export function cancelPatient() {
  const id = dom.profileName.dataset.patientId;
  const reason = dom.cancelPatientReason.value.trim();
  const signedBy = dom.cancelPatientSignature.value.trim();

  if (!id) return;

  if (!reason) {
    alert("Informe o motivo do cancelamento.");
    return;
  }

  if (!signedBy) {
    alert("Informe a assinatura de quem arquivou.");
    return;
  }

  archivePatient(id, `Cancelou: ${reason}`, "Cancelado", signedBy);
  closeCancelPatientModal();
  dom.archivesTableContainer.classList.remove("hidden");
  showSection("archivesSection");
  setActiveMenu("archivesSection");
}

export function showAbsenceModal() {
  dom.absenceReason.value = "";
  dom.absenceSignature.value = "";
  dom.absenceModal.classList.remove("hidden");
  dom.absenceReason.focus();
}

export function closeAbsenceModal() {
  dom.absenceModal.classList.add("hidden");
  dom.absenceReason.value = "";
  dom.absenceSignature.value = "";
}

export function registerPatientAbsence() {
  const id = dom.profileName.dataset.patientId;
  const reason = dom.absenceReason.value.trim();
  const signedBy = dom.absenceSignature.value.trim();
  const patient = getPatients().find((item) => item.id === id);

  if (!id) return;

  if (!reason) {
    alert("Informe o motivo da falta.");
    return;
  }

  if (patient && (patient.absences || 0) + 1 >= 3 && !signedBy) {
    alert("Informe a assinatura de quem arquivou.");
    return;
  }

  addAbsenceToPatient(id, reason, signedBy);
  closeAbsenceModal();
  renderAllPatients();
  showPatientProfile(id);
}

export function addAbsenceToPatient(id, reason, signedBy = "") {
  const now = new Date().toISOString();
  let patientAfterUpdate = null;

  const updatedPatients = getPatients().map((patient) => {
    if (patient.id !== id) return patient;

    const absences = (patient.absences || 0) + 1;
    const shouldArchive = absences >= 3;
    const archiveReason = shouldArchive ? "3 faltas" : patient.archiveReason;
    const updated = {
      ...patient,
      absences,
      absenceRecords: [
        ...(patient.absenceRecords || []),
        {
          id: crypto.randomUUID(),
          date: now,
          reason,
        },
      ],
      status: shouldArchive ? "Arquivado" : patient.status,
      archiveReason,
      archivedAt: shouldArchive ? patient.archivedAt || now : patient.archivedAt || "",
      archivedBy: shouldArchive ? signedBy : patient.archivedBy || "",
      archiveRecords: shouldArchive ? addHistoryRecord(patient, "Faltas", archiveReason, now, signedBy) : patient.archiveRecords || [],
      statusUpdatedAt: now,
      updatedAt: now,
    };

    patientAfterUpdate = updated;
    return updated;
  });

  savePatients(updatedPatients);

  if ((patientAfterUpdate?.absences || 0) >= 3) {
    removeAppointmentsByPatient(patientAfterUpdate);
  }
}

function archivePatient(id, reason, status = "Arquivado", signedBy = "") {
  const now = new Date().toISOString();
  const patient = getPatients().find((item) => item.id === id);

  if (!patient) return;

  savePatients(
    getPatients().map((item) => {
      if (item.id !== id) return item;

      return {
        ...item,
        status,
        archiveReason: reason,
        contactStatus: reason,
        archivedAt: item.archivedAt || now,
        archivedBy: signedBy,
        archiveRecords: addHistoryRecord(item, status === "Cancelado" ? "Cancelamento" : "Arquivo", reason, now, signedBy),
        statusUpdatedAt: now,
        updatedAt: now,
      };
    })
  );

  removeAppointmentsByPatient(patient);
  renderAllPatients();
}

export function schedulePatientFromProfile() {
  const patient = getPatients().find((item) => item.id === dom.profileName.dataset.patientId);

  if (!patient) return;

  dom.appointmentEditingId.value = "";
  dom.appointmentPatientId.value = patient.id;
  dom.appointmentPatient.value = patient.name;
  dom.appointmentObservation.value = patient.description || "";
  dom.appointmentDay.value = "";
  dom.appointmentTime.value = "";
  dom.appointmentTime.disabled = true;
  dom.appointmentType.value = "";
  dom.therapistName.value = "";
  showSection("scheduleSection");
  setActiveMenu("scheduleSection");
}

export function goToPatients() {
  const patient = getPatients().find((item) => item.id === dom.profileName.dataset.patientId);
  const targetSection =
    patient?.status === "Em espera"
      ? "queueSection"
      : patient?.status === "Arquivado" || patient?.status === "Cancelado"
        ? "archivesSection"
        : "patientsSection";

  showSection(targetSection);
  setActiveMenu(targetSection);
  if (targetSection === "archivesSection") {
    dom.archivesTableContainer.classList.remove("hidden");
  }
  renderAllPatients();
}

export function fillAppointmentPatient(id) {
  const patient = getPatients().find((item) => item.id === id);

  if (patient) {
    dom.appointmentPatientId.value = patient.id;
    dom.appointmentPatient.value = patient.name;
    dom.appointmentObservation.value = patient.description || "";
  }
}

export function handleWhatsappInput() {
  dom.patientWhatsapp.value = formatWhatsapp(dom.patientWhatsapp.value);
}

export function renderAllPatients() {
  renderQueue();
  renderPatientsByDay();
  renderArchives();
}
