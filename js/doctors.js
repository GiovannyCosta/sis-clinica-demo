import { DOCTORS } from "./config.js";
import { dom } from "./dom.js";
import { getAppointments } from "./storage.js";

export function renderDoctors() {
  dom.doctorsList.innerHTML = DOCTORS.map((doctor) => {
    const patients = getAppointments()
      .filter((appointment) => appointment.therapist === doctor && appointment.day && appointment.time)
      .map((appointment) => `${appointment.patient} - ${appointment.day} ${appointment.time}`);

    return `
      <article class="doctor-card">
        <button class="doctor-toggle" type="button" aria-expanded="false">
          <span class="doctor-name">${doctor}</span>
          <span class="doctor-count">${patients.length || 0} atendimento(s)</span>
        </button>
        <ul class="doctor-patients hidden">
          ${
            patients.length
              ? patients.map((patient) => `<li>${patient}</li>`).join("")
              : "<li>Nenhum paciente agendado.</li>"
          }
        </ul>
      </article>
    `;
  }).join("");

  dom.doctorsList.querySelectorAll(".doctor-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".doctor-card");
      const patientsList = card.querySelector(".doctor-patients");
      const opened = patientsList.classList.toggle("hidden") === false;

      button.setAttribute("aria-expanded", String(opened));
      card.classList.toggle("doctor-card-open", opened);
    });
  });
}

export function populateDoctorSelect() {
  const currentValue = dom.therapistName.value;

  dom.therapistName.innerHTML = `
    <option value="">Selecione</option>
    ${DOCTORS.map((doctor) => `<option value="${doctor}">${doctor}</option>`).join("")}
  `;

  if (DOCTORS.includes(currentValue)) {
    dom.therapistName.value = currentValue;
  }
}
