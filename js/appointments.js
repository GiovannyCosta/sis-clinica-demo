import { APPOINTMENT_PERIODS, DAY_AVAILABILITY, ORIENTATION_SLOTS, WEEK_DAYS } from "./config.js";
import { dom } from "./dom.js";
import { setActiveMenu, showSection } from "./navigation.js";
import { getAppointments, getCurrentRole, getPatients, saveAppointments, savePatients } from "./storage.js";
import { addAbsenceToPatient, renderAllPatients } from "./patients.js";
import { renderDoctors } from "./doctors.js";
import { sanitizeText } from "./utils.js";

let selectedAppointmentId = "";
let showTodayOnly = false;
let scheduleForcedToday = false;

function isTimeAvailable(day, time) {
  return DAY_AVAILABILITY[day]?.includes(time) || false;
}

function isOrientationSlot(day, slot) {
  return ORIENTATION_SLOTS.some((item) => item.day === day && item.time === slot.time && item.room === slot.room);
}

function normalizeName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function findPatientByAppointment(appointment) {
  if (appointment.patientId) {
    return getPatients().find((patient) => patient.id === appointment.patientId);
  }

  const targetName = normalizeName(appointment.patient);
  return getPatients().find((patient) => normalizeName(patient.name) === targetName);
}

function getAppointmentsForSlot(appointments, day, slot) {
  return appointments.filter((item) => {
    const matchesTime = item.day === day && item.time === slot.time;
    const matchesRoom = item.type === slot.room;

    return matchesTime && matchesRoom;
  });
}

function getAppointmentSlotLabel(appointment) {
  if (!appointment?.day || !appointment?.time || !appointment?.type) return "Sem horário definido";
  return `${appointment.day} às ${appointment.time} • ${appointment.type}`;
}

function getTargetAppointment(appointmentId, day, time, room) {
  return getAppointments().find((appointment) => {
    if (appointment.id === appointmentId) return false;
    return appointment.day === day && appointment.time === time && appointment.type === room;
  });
}

function updatePatientScheduleStatus(patientId, contactStatus) {
  if (!patientId) return;

  const now = new Date().toISOString();
  savePatients(
    getPatients().map((patient) => {
      if (patient.id !== patientId) return patient;

      return {
        ...patient,
        status: "Paciente",
        contactStatus,
        scheduledAt: contactStatus === "Agendado" ? now : patient.scheduledAt,
        statusUpdatedAt: now,
        updatedAt: now,
      };
    })
  );
}

function getTodayName() {
  return ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][new Date().getDay()];
}

function getVisibleScheduleDays() {
  const todayName = getTodayName();
  const days = showTodayOnly ? WEEK_DAYS.filter((day) => day === todayName) : WEEK_DAYS;
  return days.length ? days : [todayName];
}

export function saveAppointmentFromForm() {
  if (!dom.appointmentPatientId.value) {
    alert("Selecione um paciente pela fila de espera antes de agendar.");
    return;
  }

  if (!isTimeAvailable(dom.appointmentDay.value, dom.appointmentTime.value)) {
    alert("Este dia não atende nesse horário. Escolha um horário disponível na grade.");
    return;
  }

  if (isOrientationSlot(dom.appointmentDay.value, { time: dom.appointmentTime.value, room: dom.appointmentType.value })) {
    alert("Este horário está reservado para orientação.");
    return;
  }

  const occupiedAppointment = getTargetAppointment(
    "",
    dom.appointmentDay.value,
    dom.appointmentTime.value,
    dom.appointmentType.value
  );

  if (occupiedAppointment) {
    alert("Este horário já tem paciente. Use Remanejar na grade de horários.");
    return;
  }

  const appointments = getAppointments();
  const now = new Date().toISOString();
  const appointmentData = {
    id: crypto.randomUUID(),
    patientId: dom.appointmentPatientId.value,
    day: dom.appointmentDay.value,
    time: dom.appointmentTime.value,
    type: dom.appointmentType.value,
    therapist: sanitizeText(dom.therapistName.value, 120),
    patient: sanitizeText(dom.appointmentPatient.value, 120),
    status: "Marcado",
    observation: sanitizeText(dom.appointmentObservation.value, 1000),
    createdAt: now,
    updatedAt: now,
  };

  saveAppointments([...appointments, appointmentData]);
  savePatients(
    getPatients().map((patient) => {
      if (patient.id !== dom.appointmentPatientId.value) return patient;

      return {
        ...patient,
        status: "Paciente",
        contactStatus: "Agendado",
        scheduledAt: now,
        updatedAt: now,
        statusUpdatedAt: now,
      };
    })
  );

  resetAppointmentForm();
  renderAppointments();
  renderAllPatients();
  renderDoctors();
  showSection("patientsSection");
  setActiveMenu("patientsSection");
}

export function renderAppointments() {
  const appointments = getAppointments();
  const visibleDays = getVisibleScheduleDays();
  const tableHeader = document.querySelector(".appointments-table thead tr");

  if (tableHeader) {
    tableHeader.innerHTML = `
      <th>Horário / Sala</th>
      ${visibleDays.map((day) => `<th>${day}</th>`).join("")}
    `;
  }

  dom.appointmentsTable.innerHTML = "";
  renderRescheduleQueue(appointments);

  APPOINTMENT_PERIODS.forEach((period) => {
    const periodRows = period.slots.filter((slot) => visibleDays.some((day) => isTimeAvailable(day, slot.time)));

    if (periodRows.length === 0) return;

    dom.appointmentsTable.appendChild(createPeriodRow(period.label, visibleDays.length + 1));

    periodRows.forEach((slot) => {
      const row = document.createElement("tr");
      let rowContent = `
        <td class="appointment-slot-label">
          <strong>${slot.time}</strong>
          <span>${slot.room}</span>
        </td>
      `;

      visibleDays.forEach((day) => {
        if (!isTimeAvailable(day, slot.time)) {
          rowContent += `<td class="appointment-cell appointment-cell-unavailable"></td>`;
          return;
        }

        const appointmentsInSlot = getAppointmentsForSlot(appointments, day, slot);
        const slotLabel = isOrientationSlot(day, slot) ? "Orientação" : "Livre";

        rowContent += `
          <td class="appointment-cell">
            ${
              appointmentsInSlot.length
                ? appointmentsInSlot.map(renderAppointmentCard).join("")
                : `<span class="empty-slot">${slotLabel}</span>`
            }
          </td>
        `;
      });

      row.innerHTML = rowContent;
      dom.appointmentsTable.appendChild(row);
    });
  });
}

function createPeriodRow(label, colspan) {
  const row = document.createElement("tr");
  row.className = "appointment-period-row";
  row.innerHTML = `<td colspan="${colspan}">${label}</td>`;
  return row;
}

function renderAppointmentCard(appointment) {
  const isPublic = getCurrentRole() === "public";

  return `
    <article class="appointment-item">
      <span class="appointment-doctor">${appointment.therapist}</span>
      ${
        isPublic
          ? `<span class="appointment-patient">${appointment.patient}</span>`
          : `<button class="appointment-patient" data-action="show-appointment-actions" data-appointment-id="${appointment.id}">
              ${appointment.patient}
            </button>`
      }
      <span class="appointment-status">${appointment.status}</span>
    </article>
  `;
}

function renderRescheduleQueue(appointments) {
  if (getCurrentRole() === "public") {
    dom.rescheduleQueue.classList.add("hidden");
    dom.rescheduleQueue.innerHTML = "";
    return;
  }

  const pendingAppointments = appointments.filter((appointment) => appointment.status === "Aguardando remanejamento");

  if (pendingAppointments.length === 0) {
    dom.rescheduleQueue.classList.add("hidden");
    dom.rescheduleQueue.innerHTML = "";
    return;
  }

  dom.rescheduleQueue.classList.remove("hidden");
  dom.rescheduleQueue.innerHTML = `
    <div>
      <strong>Aguardando remanejamento</strong>
      <span>${pendingAppointments.length} atendimento(s) sem horário definido</span>
    </div>
    <div class="reschedule-queue-list">
      ${pendingAppointments
        .map(
          (appointment) => `
            <button class="reschedule-queue-item" type="button" data-action="open-reschedule" data-appointment-id="${appointment.id}">
              <span>${appointment.patient}</span>
              <small>${appointment.therapist || "Psicoterapeuta não informado"}</small>
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

export function openAppointmentActions(id) {
  const appointment = getAppointments().find((item) => item.id === id);

  if (!appointment) return;

  selectedAppointmentId = id;
  dom.appointmentActionsModal.dataset.appointmentId = id;

  const patient = findPatientByAppointment(appointment);
  const absences = patient ? patient.absences || 0 : 0;

  dom.appointmentActionsDoctor.textContent = `Psicoterapeuta: ${appointment.therapist}`;
  dom.appointmentActionsPatient.textContent = appointment.patient;
  dom.appointmentActionsMeta.textContent = `${appointment.day} às ${appointment.time} • ${appointment.type} • ${appointment.status}`;
  dom.appointmentActionsAbsences.textContent = patient ? `Faltas: ${absences}/3` : "Paciente não encontrado no cadastro";
  dom.appointmentActionsModal.classList.remove("hidden");
}

export function closeAppointmentActions() {
  selectedAppointmentId = "";
  delete dom.appointmentActionsModal.dataset.appointmentId;
  dom.appointmentActionsModal.classList.add("hidden");
}

export function openRescheduleModal(id = selectedAppointmentId) {
  const appointment = getAppointments().find((item) => item.id === id);

  if (!appointment) return;

  closeAppointmentActions();
  selectedAppointmentId = id;
  dom.rescheduleModal.dataset.appointmentId = id;
  dom.reschedulePatientInfo.textContent = `${appointment.patient} • ${appointment.therapist || "Psicoterapeuta não informado"} • ${getAppointmentSlotLabel(appointment)}`;
  dom.rescheduleDay.value = appointment.day || "";
  dom.rescheduleTime.value = appointment.time || "";
  dom.rescheduleRoom.value = appointment.type || "";
  updateRescheduleTimeOptions();
  updateRescheduleConflict();
  dom.rescheduleModal.classList.remove("hidden");
}

export function closeRescheduleModal() {
  selectedAppointmentId = "";
  delete dom.rescheduleModal.dataset.appointmentId;
  dom.rescheduleModal.classList.add("hidden");
  dom.rescheduleConflict.classList.add("hidden");
}

function getRescheduleTarget() {
  return {
    day: dom.rescheduleDay.value,
    time: dom.rescheduleTime.value,
    room: dom.rescheduleRoom.value,
  };
}

export function updateRescheduleTimeOptions() {
  const selectedDay = dom.rescheduleDay.value;

  dom.rescheduleTime.disabled = !selectedDay;

  Array.from(dom.rescheduleTime.options).forEach((option) => {
    if (!option.value) return;

    const available = selectedDay ? isTimeAvailable(selectedDay, option.value) : false;
    option.hidden = !available;
    option.disabled = !available;
  });

  if (!selectedDay || (dom.rescheduleTime.value && !isTimeAvailable(selectedDay, dom.rescheduleTime.value))) {
    dom.rescheduleTime.value = "";
  }
}

export function updateRescheduleConflict() {
  const appointment = getAppointments().find((item) => item.id === selectedAppointmentId);
  const { day, time, room } = getRescheduleTarget();
  const hasTarget = day && time && room;
  const isOrientation = hasTarget && isOrientationSlot(day, { time, room });
  const conflict = hasTarget ? getTargetAppointment(selectedAppointmentId, day, time, room) : null;
  const canSwap = Boolean(appointment?.day && appointment?.time && appointment?.type);

  dom.confirmRescheduleMoveBtn.disabled = !hasTarget || isOrientation || Boolean(conflict);
  dom.confirmRescheduleSwapBtn.classList.toggle("hidden", !conflict || isOrientation || !canSwap);
  dom.confirmRescheduleHoldBtn.classList.toggle("hidden", !conflict || isOrientation);

  if (!hasTarget) {
    dom.rescheduleConflict.classList.add("hidden");
    dom.rescheduleConflict.textContent = "";
    return;
  }

  if (isOrientation) {
    dom.rescheduleConflict.classList.remove("hidden");
    dom.rescheduleConflict.textContent = "Este horário está reservado para orientação.";
    return;
  }

  if (conflict) {
    dom.rescheduleConflict.classList.remove("hidden");
    dom.rescheduleConflict.innerHTML = `
      <strong>Conflito encontrado</strong>
      <span>${conflict.patient} já está em ${day} às ${time} • ${room}.</span>
    `;
    return;
  }

  dom.rescheduleConflict.classList.remove("hidden");
  dom.rescheduleConflict.textContent = appointment
    ? `${appointment.patient} será movido para ${day} às ${time} • ${room}.`
    : "";
}

function applyReschedule(mode) {
  const appointmentId = selectedAppointmentId;
  const currentAppointment = getAppointments().find((appointment) => appointment.id === appointmentId);
  const { day, time, room } = getRescheduleTarget();

  if (!currentAppointment || !day || !time || !room) return;

  if (isOrientationSlot(day, { time, room })) {
    alert("Este horário está reservado para orientação.");
    return;
  }

  const conflict = getTargetAppointment(appointmentId, day, time, room);
  if (conflict && mode === "move") return;

  const now = new Date().toISOString();
  const originalSlot = {
    day: currentAppointment.day,
    time: currentAppointment.time,
    type: currentAppointment.type,
  };

  saveAppointments(
    getAppointments().map((appointment) => {
      if (appointment.id === appointmentId) {
        return {
          ...appointment,
          day,
          time,
          type: room,
          status: "Marcado",
          previousSchedule: originalSlot,
          updatedAt: now,
        };
      }

      if (conflict && appointment.id === conflict.id && mode === "swap") {
        return {
          ...appointment,
          day: originalSlot.day,
          time: originalSlot.time,
          type: originalSlot.type,
          status: "Marcado",
          previousSchedule: { day, time, type: room },
          updatedAt: now,
        };
      }

      if (conflict && appointment.id === conflict.id && mode === "hold") {
        return {
          ...appointment,
          day: "",
          time: "",
          type: "",
          status: "Aguardando remanejamento",
          previousSchedule: { day, time, type: room },
          updatedAt: now,
        };
      }

      return appointment;
    })
  );

  updatePatientScheduleStatus(currentAppointment.patientId, "Agendado");
  if (conflict && mode === "hold") {
    updatePatientScheduleStatus(conflict.patientId, "Aguardando remanejamento");
  }
  if (conflict && mode === "swap") {
    updatePatientScheduleStatus(conflict.patientId, "Agendado");
  }

  closeRescheduleModal();
  renderAppointments();
  renderAllPatients();
  renderDoctors();
}

export function confirmRescheduleMove() {
  applyReschedule("move");
}

export function confirmRescheduleSwap() {
  applyReschedule("swap");
}

export function confirmRescheduleHold() {
  applyReschedule("hold");
}

export function showAppointmentAbsenceModal() {
  if (!selectedAppointmentId) return;

  dom.appointmentAbsenceReason.value = "";
  dom.appointmentAbsenceSignature.value = "";
  dom.appointmentAbsenceModal.classList.remove("hidden");
  dom.appointmentAbsenceReason.focus();
}

export function closeAppointmentAbsenceModal() {
  dom.appointmentAbsenceModal.classList.add("hidden");
  dom.appointmentAbsenceReason.value = "";
  dom.appointmentAbsenceSignature.value = "";
}

export function registerSelectedAppointmentAbsence() {
  if (!selectedAppointmentId) return;

  const reason = dom.appointmentAbsenceReason.value.trim();
  const signedBy = dom.appointmentAbsenceSignature.value.trim();
  if (!reason) {
    alert("Informe a justificativa da falta.");
    return;
  }

  const appointment = getAppointments().find((item) => item.id === selectedAppointmentId);
  if (!appointment) return;

  const patient = findPatientByAppointment(appointment);
  if (patient && (patient.absences || 0) + 1 >= 3 && !signedBy) {
    alert("Informe a assinatura de quem arquivou.");
    return;
  }

  saveAppointments(getAppointments().filter((item) => item.id !== selectedAppointmentId));

  if (patient) {
    addAbsenceToPatient(patient.id, reason, signedBy);
  }

  closeAppointmentAbsenceModal();
  closeAppointmentActions();
  renderAppointments();
  renderAllPatients();
  renderDoctors();
}

export function updateAvailableAppointmentTimes() {
  const selectedDay = dom.appointmentDay.value;

  dom.appointmentTime.disabled = !selectedDay;

  Array.from(dom.appointmentTime.options).forEach((option) => {
    if (!option.value) return;

    const available = selectedDay ? isTimeAvailable(selectedDay, option.value) : false;
    const orientationOnly = selectedDay
      ? ORIENTATION_SLOTS.some((slot) => slot.day === selectedDay && slot.time === option.value)
      : false;
    option.hidden = !available || orientationOnly;
    option.disabled = !available || orientationOnly;
  });

  if (!selectedDay || (dom.appointmentTime.value && !isTimeAvailable(selectedDay, dom.appointmentTime.value))) {
    dom.appointmentTime.value = "";
  }
}

export function showFullSchedule() {
  if (scheduleForcedToday) {
    showTodaySchedule();
    return;
  }

  showTodayOnly = false;
  dom.showFullScheduleBtn.classList.add("active");
  dom.showTodayScheduleBtn.classList.remove("active");
  renderAppointments();
}

export function showTodaySchedule() {
  showTodayOnly = true;
  dom.showTodayScheduleBtn.classList.add("active");
  dom.showFullScheduleBtn.classList.remove("active");
  renderAppointments();
}

export function setMobileScheduleMode(forceToday) {
  scheduleForcedToday = forceToday;
  dom.showFullScheduleBtn.disabled = forceToday;
  dom.showFullScheduleBtn.classList.toggle("hidden", forceToday);

  if (forceToday) {
    showTodayOnly = true;
    dom.showTodayScheduleBtn.classList.add("active");
    dom.showFullScheduleBtn.classList.remove("active");
  }

  renderAppointments();
}

export function resetAppointmentForm() {
  dom.appointmentForm.reset();
  dom.appointmentEditingId.value = "";
  dom.appointmentPatientId.value = "";
  dom.cancelAppointmentEditBtn.classList.add("hidden");
  updateAvailableAppointmentTimes();
}
