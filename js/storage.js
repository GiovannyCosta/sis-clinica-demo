import { fetchAppointments, fetchPatients, pushAppointments, pushPatients, setApiToken } from "./api.js";

let authState = {
  logged: "",
  role: "",
  user: null,
};

let patientsCache = [];
let appointmentsCache = [];

export const isLoggedIn = () => authState.logged === "true";

export const setLoggedIn = (user = null, token = "") => {
  authState = {
    logged: "true",
    role: user?.role || "intern",
    user,
  };
  setApiToken(token);
};

export const setPublicMode = () => {
  authState = {
    logged: "public",
    role: "public",
    user: null,
  };
  setApiToken("");
};

export const clearLogin = () => {
  authState = {
    logged: "",
    role: "",
    user: null,
  };
  patientsCache = [];
  appointmentsCache = [];
  setApiToken("");
};

export const getCurrentRole = () => authState.role;

export const getCurrentUser = () => authState.user;

export const getPatients = () => patientsCache;

export const savePatients = (patients) => {
  patientsCache = Array.isArray(patients) ? patients : [];
  pushPatients(patientsCache);
};

export const getAppointments = () => appointmentsCache;

export const saveAppointments = (appointments) => {
  appointmentsCache = Array.isArray(appointments) ? appointments : [];
  pushAppointments(appointmentsCache);
};

export async function hydrateFromBackend({ publicOnly = false } = {}) {
  try {
    appointmentsCache = await fetchAppointments({ publicOnly });

    if (!publicOnly) {
      patientsCache = await fetchPatients();
    } else {
      patientsCache = [];
    }

    return true;
  } catch (error) {
    console.warn(error.message);
    return false;
  }
}
