import { importBackupDataToBackend, loginApi, resetDemoData } from "./api.js";
import { dom } from "./dom.js";
import { activateTab, setActiveMenu, showApp, showLogin, showSection } from "./navigation.js";
import {
  clearLogin,
  getAppointments,
  getCurrentRole,
  getPatients,
  hydrateFromBackend,
  isLoggedIn,
  setLoggedIn,
  setPublicMode,
} from "./storage.js";
import {
  closeArchivedProfile,
  closeAbsenceModal,
  closeCancelPatientModal,
  closeNotConfirmedModal,
  cancelPatient,
  fillAppointmentPatient,
  goToPatients,
  handleOriginChange,
  handleWhatsappInput,
  markAsNoResponse,
  markAsNotConfirmed,
  registerPatientAbsence,
  renderAllPatients,
  resetPatientForm,
  savePatientFromForm,
  schedulePatientFromProfile,
  setQueueUrgencyFilter,
  setTodayDate,
  showArchivedProfile,
  showAbsenceModal,
  showCancelPatientModal,
  showNotConfirmedModal,
  showPatientProfile,
  editPatient,
  toggleStudentFields,
} from "./patients.js";
import {
  closeAppointmentActions,
  closeAppointmentAbsenceModal,
  closeRescheduleModal,
  confirmRescheduleHold,
  confirmRescheduleMove,
  confirmRescheduleSwap,
  openAppointmentActions,
  openRescheduleModal,
  registerSelectedAppointmentAbsence,
  renderAppointments,
  resetAppointmentForm,
  saveAppointmentFromForm,
  setMobileScheduleMode,
  showAppointmentAbsenceModal,
  showFullSchedule,
  showTodaySchedule,
  updateAvailableAppointmentTimes,
  updateRescheduleConflict,
  updateRescheduleTimeOptions,
} from "./appointments.js";
import { exportScheduleDocx, exportSchedulePdf } from "./exports.js";
import { populateDoctorSelect, renderDoctors } from "./doctors.js";

let backendRefreshTimer = null;

async function init() {
  bindEvents();
  await checkLogin();
  populateDoctorSelect();
  renderDoctors();
  setTodayDate();
  toggleStudentFields();
  renderAllPatients();
  renderAppointments();
  renderDashboard();
  updateAvailableAppointmentTimes();
  hideLoadingScreen();
}

function bindEvents() {
  dom.loginForm.addEventListener("submit", handleLogin);
  dom.viewScheduleBtn.addEventListener("click", handlePublicSchedule);
  dom.logoutBtn.addEventListener("click", handleLogout);
  dom.exportLocalDataBtn.addEventListener("click", exportLocalBackup);
  dom.importBackupDataBtn.addEventListener("click", () => dom.importBackupDataInput.click());
  dom.importBackupDataInput.addEventListener("change", importBackupFromFile);
  dom.resetDemoDataBtn.addEventListener("click", resetDemoState);
  dom.sidebarToggleBtn.addEventListener("click", toggleSidebar);
  dom.mobileMenuBtn.addEventListener("click", toggleMobileMenu);
  dom.sidebarOverlay.addEventListener("click", closeMobileMenu);

  dom.menuButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showSection(button.dataset.screen);
      setActiveMenu(button.dataset.screen);
      closeMobileMenu();
    });
  });

  dom.tabButtons.forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });

  document.querySelectorAll("[data-screen-shortcut]").forEach((button) => {
    button.addEventListener("click", () => {
      const sectionId = button.dataset.screenShortcut;
      showSection(sectionId);
      setActiveMenu(sectionId);
    });
  });

  dom.patientForm.addEventListener("submit", (event) => {
    event.preventDefault();
    savePatientFromForm();
  });

  dom.appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveAppointmentFromForm();
  });

  dom.cancelEditBtn.addEventListener("click", () => {
    resetPatientForm();
    showSection("queueSection");
    setActiveMenu("queueSection");
  });

  dom.cancelAppointmentEditBtn.addEventListener("click", resetAppointmentForm);
  dom.appointmentDay.addEventListener("change", updateAvailableAppointmentTimes);
  dom.rescheduleDay.addEventListener("change", () => {
    updateRescheduleTimeOptions();
    updateRescheduleConflict();
  });
  dom.rescheduleTime.addEventListener("change", updateRescheduleConflict);
  dom.rescheduleRoom.addEventListener("change", updateRescheduleConflict);
  dom.confirmRescheduleMoveBtn.addEventListener("click", confirmRescheduleMove);
  dom.confirmRescheduleSwapBtn.addEventListener("click", confirmRescheduleSwap);
  dom.confirmRescheduleHoldBtn.addEventListener("click", confirmRescheduleHold);
  dom.closeRescheduleModalBtn.addEventListener("click", closeRescheduleModal);
  dom.appointmentActionsRescheduleBtn.addEventListener("click", () => openRescheduleModal());
  dom.appointmentActionsAbsenceBtn.addEventListener("click", showAppointmentAbsenceModal);
  dom.appointmentActionsCloseBtn.addEventListener("click", closeAppointmentActions);
  dom.showFullScheduleBtn.addEventListener("click", showFullSchedule);
  dom.showTodayScheduleBtn.addEventListener("click", showTodaySchedule);
  dom.exportSchedulePdfBtn.addEventListener("click", exportSchedulePdf);
  dom.exportScheduleDocxBtn.addEventListener("click", exportScheduleDocx);
  dom.searchQueueInput.addEventListener("input", renderAllPatients);
  dom.originFilter.addEventListener("change", renderAllPatients);
  dom.origin.addEventListener("change", handleOriginChange);
  dom.patientWhatsapp.addEventListener("input", handleWhatsappInput);
  dom.isStudent.addEventListener("change", toggleStudentFields);
  window.addEventListener("focus", refreshBackendData);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      refreshBackendData();
    }
  });
  document.addEventListener("click", handleDocumentClick);
  window.addEventListener("resize", handleResponsiveLayout);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
  });
  handleResponsiveLayout();
}

function toggleSidebar() {
  const collapsed = dom.appScreen.classList.toggle("sidebar-collapsed");
  dom.sidebarToggleBtn.textContent = collapsed ? ">" : "<";
  dom.sidebarToggleBtn.setAttribute("aria-label", collapsed ? "Abrir barra lateral" : "Fechar barra lateral");
  dom.sidebarToggleBtn.setAttribute("aria-expanded", String(!collapsed));
}

function isMobileViewport() {
  return window.matchMedia("(max-width: 760px)").matches;
}

function openMobileMenu() {
  if (getCurrentRole() === "public") return;

  dom.appScreen.classList.add("mobile-menu-open");
  dom.mobileMenuBtn.setAttribute("aria-expanded", "true");
  dom.mobileMenuBtn.setAttribute("aria-label", "Fechar menu");
}

function closeMobileMenu() {
  dom.appScreen.classList.remove("mobile-menu-open");
  dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
  dom.mobileMenuBtn.setAttribute("aria-label", "Abrir menu");
}

function toggleMobileMenu() {
  if (dom.appScreen.classList.contains("mobile-menu-open")) {
    closeMobileMenu();
    return;
  }

  openMobileMenu();
}

function handleResponsiveLayout() {
  const mobile = isMobileViewport();
  setMobileScheduleMode(mobile);

  if (!mobile) {
    closeMobileMenu();
  }
}

function hideLoadingScreen() {
  window.setTimeout(() => {
    dom.loadingScreen.classList.add("loading-screen-hidden");
  }, 450);
}

function showLoadingScreen() {
  dom.loadingScreen.classList.remove("loading-screen-hidden");
}

function setLoginMessage(message, type = "error") {
  dom.loginError.textContent = message;
  dom.loginError.classList.toggle("success-message", type === "success");
}

function clearLoginMessage() {
  setLoginMessage("");
}

async function startAuthorizedLogin() {
  setLoginMessage("Login autorizado. Carregando sistema...", "success");
  await new Promise((resolve) => window.setTimeout(resolve, 650));
  showLoadingScreen();
}

async function handleLogin(event) {
  event.preventDefault();

  const user = dom.loginUser.value.trim();
  const password = dom.loginPassword.value.trim();

  try {
    const result = await loginApi(user, password);
    await startAuthorizedLogin();
    setLoggedIn(result.user, result.token);
    const hydrated = await hydrateFromBackend();
    if (!hydrated) {
      clearLogin();
      hideLoadingScreen();
      setLoginMessage("Login feito, mas não foi possível carregar os dados da demo. Tente novamente.");
      return;
    }
    enterApp(result.user.role);
    hideLoadingScreen();
  } catch (error) {
    console.warn(error.message);
    if (error.status === 401 || error.status === 403) {
      setLoginMessage(error.message || "Usuário ou senha incorretos.");
      return;
    }
    setLoginMessage(error.message || "Erro ao entrar no sistema.");
  }
}

function handleLogout() {
  stopBackendRefresh();
  clearLogin();
  applyAccessMode("");
  clearLoginMessage();
  dom.loginForm.reset();
  showLogin();
}

async function handlePublicSchedule() {
  setPublicMode();
  await hydrateFromBackend({ publicOnly: true });
  enterApp("public");
  renderAppointments();
  hideLoadingScreen();
}

async function checkLogin() {
  const role = getCurrentRole();

  if (role === "public") {
    await hydrateFromBackend({ publicOnly: true });
    enterApp("public");
    return;
  }

  if (isLoggedIn()) {
    const hydrated = await hydrateFromBackend();
    if (!hydrated) {
      clearLogin();
      setLoginMessage("Sua sessão expirou ou não carregou os dados. Faça login novamente.");
      showLogin();
      return;
    }
    enterApp(role || "intern");
    return;
  }

  showLogin();
}

function enterApp(role) {
  applyAccessMode(role);
  showApp();
  showSection(role === "public" ? "appointmentsSection" : "dashboardSection");
  setActiveMenu(role === "public" ? "appointmentsSection" : "dashboardSection");
  renderDashboard();
  startBackendRefresh(role);
}

function applyAccessMode(role) {
  const publicMode = role === "public";
  const adminMode = role === "admin";
  document.body.dataset.role = role || "guest";
  dom.sidebar.classList.toggle("hidden", publicMode);
  dom.mobileMenuBtn.classList.toggle("hidden", publicMode);
  dom.appScreen.classList.toggle("public-schedule-mode", publicMode);
  dom.adminOnlyElements.forEach((element) => element.classList.toggle("hidden", !adminMode));
  closeMobileMenu();
  dom.appointmentActionsModal.classList.add("hidden");
  dom.rescheduleModal.classList.add("hidden");
  dom.appointmentAbsenceModal.classList.add("hidden");
}

async function refreshBackendData() {
  const role = getCurrentRole();
  if (!role) return;

  const synced = await hydrateFromBackend({ publicOnly: role === "public" });
  if (!synced) return;

  renderAllPatients();
  renderAppointments();
  renderDoctors();
  renderDashboard();
  updateAvailableAppointmentTimes();
}

function startBackendRefresh(role) {
  stopBackendRefresh();

  if (!role) return;

  backendRefreshTimer = window.setInterval(refreshBackendData, 30000);
}

function stopBackendRefresh() {
  if (!backendRefreshTimer) return;

  window.clearInterval(backendRefreshTimer);
  backendRefreshTimer = null;
}

function renderDashboard() {
  if (!dom.dashboardStats) return;

  const patients = getPatients();
  const appointments = getAppointments();
  const waiting = patients.filter((patient) => patient.status === "Em espera").length;
  const urgent = patients.filter((patient) => patient.status === "Em espera" && patient.urgent === "Sim").length;
  const scheduled = patients.filter((patient) => patient.status === "Paciente").length;
  const archived = patients.filter((patient) => patient.status === "Arquivado" || patient.status === "Cancelado").length;
  const activeAppointments = appointments.filter((appointment) => appointment.day && appointment.time).length;
  const pendingReschedule = appointments.filter((appointment) => appointment.status === "Aguardando remanejamento").length;
  const absences = patients.reduce((total, patient) => total + (Number(patient.absences) || 0), 0);

  const stats = [
    { label: "Na fila", value: waiting, detail: `${urgent} urgente(s)` },
    { label: "Pacientes", value: scheduled, detail: "com horário ativo" },
    { label: "Horários", value: activeAppointments, detail: `${pendingReschedule} remanejamento(s)` },
    { label: "Faltas", value: absences, detail: "registradas na demo" },
    { label: "Arquivos", value: archived, detail: "histórico fictício" },
  ];

  dom.dashboardStats.innerHTML = stats
    .map(
      (stat) => `
        <article class="dashboard-card">
          <span>${stat.label}</span>
          <strong>${stat.value}</strong>
          <small>${stat.detail}</small>
        </article>
      `
    )
    .join("");
}

async function resetDemoState() {
  const confirmed = window.confirm("Restaurar os dados fictícios originais da demo?");
  if (!confirmed) return;

  resetDemoData();
  await hydrateFromBackend();
  renderAllPatients();
  renderAppointments();
  renderDoctors();
  renderDashboard();
  updateAvailableAppointmentTimes();
  alert("Demo restaurada com dados fictícios originais.");
}

function getLocalBackup() {
  return {
    exportedAt: new Date().toISOString(),
    source: window.location.origin,
    patients: getPatients(),
    appointments: getAppointments(),
  };
}

function exportLocalBackup() {
  if (getCurrentRole() !== "admin") {
    alert("Apenas admin pode exportar dados locais.");
    return;
  }

  const backup = getLocalBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = URL.createObjectURL(blob);
  link.download = `sis-clinica-backup-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

async function importBackupFromFile(event) {
  const [file] = event.target.files || [];
  event.target.value = "";

  if (!file) return;

  if (getCurrentRole() !== "admin") {
    alert("Apenas admin pode importar backup.");
    return;
  }

  try {
    const backup = JSON.parse(await file.text());
    const patientsCount = Array.isArray(backup.patients) ? backup.patients.length : 0;
    const appointmentsCount = Array.isArray(backup.appointments) ? backup.appointments.length : 0;

    if (!patientsCount && !appointmentsCount) {
      alert("Backup sem pacientes ou horários para importar.");
      return;
    }

    const confirmed = window.confirm(
      `Importar ${patientsCount} paciente(s) e ${appointmentsCount} horário(s) para esta demo?`
    );

    if (!confirmed) return;

    const result = await importBackupDataToBackend(backup);
    await hydrateFromBackend();
    renderAllPatients();
    renderAppointments();
    renderDoctors();
    alert(`Importação concluída: ${result.imported.patients} paciente(s) e ${result.imported.appointments} horário(s).`);
  } catch (error) {
    alert(error.message || "Não foi possível importar o backup.");
  }
}

function handleDocumentClick(event) {
  const actionElement = event.target.closest("[data-action]");

  if (!actionElement) return;

  const { action, patientId, appointmentId } = actionElement.dataset;
  const role = getCurrentRole();

  if (role === "public" && action !== "close-appointment-absence") {
    return;
  }

  const actions = {
    "show-patient-profile": () => showPatientProfile(patientId),
    "show-archived-profile": () => showArchivedProfile(patientId),
    "close-archived-profile": closeArchivedProfile,
    "edit-patient": () => editPatient(),
    "schedule-patient": schedulePatientFromProfile,
    "go-to-patients": goToPatients,
    "set-queue-urgency": () => setQueueUrgencyFilter(actionElement.dataset.filter || ""),
    "show-not-confirmed": () => showNotConfirmedModal("Não confirmou"),
    "close-not-confirmed": closeNotConfirmedModal,
    "show-absence-modal": showAbsenceModal,
    "close-absence-modal": closeAbsenceModal,
    "register-absence": registerPatientAbsence,
    "mark-not-confirmed": markAsNotConfirmed,
    "mark-no-response": markAsNoResponse,
    "cancel-patient": showCancelPatientModal,
    "close-cancel-patient": closeCancelPatientModal,
    "confirm-cancel-patient": cancelPatient,
    "fill-appointment-patient": () => fillAppointmentPatient(patientId),
    "show-appointment-actions": () => openAppointmentActions(appointmentId),
    "open-reschedule": () => openRescheduleModal(appointmentId),
    "confirm-appointment-absence": registerSelectedAppointmentAbsence,
    "close-appointment-absence": closeAppointmentAbsenceModal,
  };

  actions[action]?.();
}

document.addEventListener("DOMContentLoaded", init);
