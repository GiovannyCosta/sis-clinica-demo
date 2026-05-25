const STORAGE_KEYS = {
  patients: "sisClinicaDemoPatients",
  appointments: "sisClinicaDemoAppointments",
};

let authToken = "";

const seedPatients = [
  {
    id: "demo-patient-001",
    name: "Marina Alves",
    whatsapp: "(92) 98888-1201",
    age: "29",
    birthDate: "1996-04-12",
    student: "Não",
    studentCourse: "",
    studentShift: "",
    studentClass: "",
    studentPeriod: "",
    studentRoom: "",
    origin: "WhatsApp",
    registrationDate: "2026-05-04",
    urgent: "Sim",
    bestDay: "Segunda à tarde",
    preferredTimes: ["Tarde"],
    description: "Busca acolhimento inicial para ansiedade e rotina de estudos.",
    status: "Em espera",
    contactStatus: "Aguardando contato",
    absences: 0,
    absenceRecords: [],
    archiveRecords: [],
    createdAt: "2026-05-04T13:10:00.000Z",
    updatedAt: "2026-05-04T13:10:00.000Z",
    statusUpdatedAt: "2026-05-04T13:10:00.000Z",
  },
  {
    id: "demo-patient-002",
    name: "Carlos Menezes",
    whatsapp: "(92) 97777-3402",
    age: "41",
    birthDate: "1984-09-03",
    student: "Não",
    studentCourse: "",
    studentShift: "",
    studentClass: "",
    studentPeriod: "",
    studentRoom: "",
    origin: "Atendimento",
    registrationDate: "2026-04-22",
    urgent: "Não",
    bestDay: "Quarta à noite",
    preferredTimes: ["Noite"],
    description: "Paciente encaminhado para acompanhamento semanal.",
    status: "Paciente",
    contactStatus: "Agendado",
    absences: 1,
    absenceRecords: [
      {
        id: "demo-absence-001",
        reason: "Falta justificada por compromisso de trabalho.",
        date: "2026-05-13T20:30:00.000Z",
        signedBy: "",
      },
    ],
    archiveRecords: [],
    scheduledAt: "2026-05-06T16:30:00.000Z",
    createdAt: "2026-04-22T12:20:00.000Z",
    updatedAt: "2026-05-13T20:30:00.000Z",
    statusUpdatedAt: "2026-05-06T16:30:00.000Z",
  },
  {
    id: "demo-patient-003",
    name: "Bianca Rocha",
    whatsapp: "(92) 96666-4503",
    age: "22",
    birthDate: "2003-11-18",
    student: "Sim",
    studentCourse: "Psicologia",
    studentShift: "Noturno",
    studentClass: "PSI-06",
    studentPeriod: "6º",
    studentRoom: "304",
    origin: "Clínica-escola",
    registrationDate: "2026-05-01",
    urgent: "Sim",
    bestDay: "Terça pela manhã",
    preferredTimes: ["Manhã"],
    description: "Aluna solicitou acolhimento com prioridade por demanda acadêmica.",
    status: "Paciente",
    contactStatus: "Agendado",
    absences: 0,
    absenceRecords: [],
    archiveRecords: [],
    scheduledAt: "2026-05-07T14:00:00.000Z",
    createdAt: "2026-05-01T14:00:00.000Z",
    updatedAt: "2026-05-07T14:00:00.000Z",
    statusUpdatedAt: "2026-05-07T14:00:00.000Z",
  },
  {
    id: "demo-patient-004",
    name: "Rafael Costa",
    whatsapp: "(92) 95555-7804",
    age: "35",
    birthDate: "1990-02-08",
    student: "Não",
    studentCourse: "",
    studentShift: "",
    studentClass: "",
    studentPeriod: "",
    studentRoom: "",
    origin: "WhatsApp",
    registrationDate: "2026-04-18",
    urgent: "Não",
    bestDay: "Sexta pela manhã",
    preferredTimes: ["Manhã"],
    description: "Paciente concluiu ciclo de contato e foi arquivado na demo.",
    status: "Arquivado",
    contactStatus: "Não respondeu",
    absences: 0,
    absenceRecords: [],
    archiveRecords: [
      {
        id: "demo-archive-001",
        type: "Não respondeu",
        reason: "Três tentativas de contato sem retorno.",
        date: "2026-05-10T15:00:00.000Z",
        signedBy: "Coordenação Demo",
      },
    ],
    archiveReason: "Não respondeu",
    archivedAt: "2026-05-10T15:00:00.000Z",
    archivedBy: "Coordenação Demo",
    createdAt: "2026-04-18T10:40:00.000Z",
    updatedAt: "2026-05-10T15:00:00.000Z",
    statusUpdatedAt: "2026-05-10T15:00:00.000Z",
  },
  {
    id: "demo-patient-005",
    name: "Luana Martins",
    whatsapp: "(92) 94444-5605",
    age: "27",
    birthDate: "1998-07-24",
    student: "Não",
    studentCourse: "",
    studentShift: "",
    studentClass: "",
    studentPeriod: "",
    studentRoom: "",
    origin: "Atendimento",
    registrationDate: "2026-05-12",
    urgent: "Não",
    bestDay: "Quinta pela manhã",
    preferredTimes: ["Manhã"],
    description: "Inscrição fictícia para demonstrar filtro da fila.",
    status: "Em espera",
    contactStatus: "Aguardando contato",
    absences: 0,
    absenceRecords: [],
    archiveRecords: [],
    createdAt: "2026-05-12T11:20:00.000Z",
    updatedAt: "2026-05-12T11:20:00.000Z",
    statusUpdatedAt: "2026-05-12T11:20:00.000Z",
  },
];

const seedAppointments = [
  {
    id: "demo-appointment-001",
    patientId: "demo-patient-002",
    day: "Quarta",
    time: "19:00",
    type: "SL Adulto",
    therapist: "Ana Clara",
    patient: "Carlos Menezes",
    status: "Marcado",
    observation: "Atendimento semanal fictício.",
    createdAt: "2026-05-06T16:30:00.000Z",
    updatedAt: "2026-05-06T16:30:00.000Z",
  },
  {
    id: "demo-appointment-002",
    patientId: "demo-patient-003",
    day: "Terça",
    time: "09:00",
    type: "SL Infantil",
    therapist: "Bárbara",
    patient: "Bianca Rocha",
    status: "Marcado",
    observation: "Dado de demonstração.",
    createdAt: "2026-05-07T14:00:00.000Z",
    updatedAt: "2026-05-07T14:00:00.000Z",
  },
  {
    id: "demo-appointment-003",
    patientId: "",
    day: "",
    time: "",
    type: "",
    therapist: "Ingrid L",
    patient: "Paciente aguardando remanejamento",
    status: "Aguardando remanejamento",
    observation: "Exemplo para demonstrar fila de remanejamento.",
    createdAt: "2026-05-14T18:00:00.000Z",
    updatedAt: "2026-05-14T18:00:00.000Z",
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readStorage(key, fallback) {
  const stored = window.localStorage.getItem(key);
  if (!stored) return clone(fallback);

  try {
    return JSON.parse(stored);
  } catch {
    return clone(fallback);
  }
}

function writeStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeedData() {
  if (!window.localStorage.getItem(STORAGE_KEYS.patients)) {
    writeStorage(STORAGE_KEYS.patients, seedPatients);
  }

  if (!window.localStorage.getItem(STORAGE_KEYS.appointments)) {
    writeStorage(STORAGE_KEYS.appointments, seedAppointments);
  }
}

ensureSeedData();

export function setApiToken(token = "") {
  authToken = token;
}

export async function loginApi(username, password) {
  const normalizedUser = username.trim().toLowerCase();
  const validAdmin = normalizedUser === "admin" && password === "admin123";
  const validIntern = normalizedUser === "estagiario" && password === "demo123";

  if (!validAdmin && !validIntern) {
    throw new Error("Use admin/admin123 ou estagiario/demo123 nesta demo.");
  }

  const role = validAdmin ? "admin" : "intern";
  return {
    token: `demo-token-${role}`,
    user: {
      id: `demo-user-${role}`,
      username: normalizedUser,
      role,
    },
  };
}

export async function fetchPatients() {
  return readStorage(STORAGE_KEYS.patients, seedPatients);
}

export async function fetchAppointments() {
  return readStorage(STORAGE_KEYS.appointments, seedAppointments);
}

export function resetDemoData() {
  writeStorage(STORAGE_KEYS.patients, seedPatients);
  writeStorage(STORAGE_KEYS.appointments, seedAppointments);
}

export function pushPatients(patients) {
  if (!authToken) return;
  writeStorage(STORAGE_KEYS.patients, Array.isArray(patients) ? patients : []);
}

export function pushAppointments(appointments) {
  if (!authToken) return;
  writeStorage(STORAGE_KEYS.appointments, Array.isArray(appointments) ? appointments : []);
}

export async function importBackupDataToBackend(backup) {
  if (!authToken) throw new Error("Faça login como admin antes de importar.");

  const patients = Array.isArray(backup?.patients) ? backup.patients : [];
  const appointments = Array.isArray(backup?.appointments) ? backup.appointments : [];

  writeStorage(STORAGE_KEYS.patients, patients);
  writeStorage(STORAGE_KEYS.appointments, appointments);

  return {
    imported: {
      patients: patients.length,
      appointments: appointments.length,
    },
  };
}
