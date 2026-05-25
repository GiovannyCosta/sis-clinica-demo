export const WEEK_DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];

export const DOCTORS = [
  "Allan",
  "Alquizana",
  "Ana Clara",
  "Ana Flávia",
  "Bárbara",
  "Elizabeth",
  "Evelyn",
  "Gisele",
  "Herica",
  "Ingrid L",
  "Ingrid R",
  "Joana",
  "Kayllane",
  "Keven",
  "Paula",
  "Thamires",
];

export const APPOINTMENT_PERIODS = [
  {
    label: "MANHÃ",
    slots: [
      { time: "08:00", room: "SL Adulto" },
      { time: "08:00", room: "SL Infantil" },
      { time: "09:00", room: "SL Adulto" },
      { time: "09:00", room: "SL Infantil" },
      { time: "10:00", room: "SL Adulto" },
      { time: "10:00", room: "SL Infantil" },
      { time: "11:00", room: "SL Adulto" },
      { time: "11:00", room: "SL Infantil" },
    ],
  },
  {
    label: "TARDE",
    slots: [
      { time: "13:00", room: "SL Adulto" },
      { time: "13:00", room: "SL Infantil" },
      { time: "14:00", room: "SL Adulto" },
      { time: "14:00", room: "SL Infantil" },
      { time: "15:00", room: "SL Adulto" },
      { time: "15:00", room: "SL Infantil" },
      { time: "16:00", room: "SL Adulto" },
      { time: "16:00", room: "SL Infantil" },
      { time: "17:00", room: "SL Adulto" },
      { time: "17:00", room: "SL Infantil" },
    ],
  },
  {
    label: "NOITE",
    slots: [
      { time: "18:00", room: "SL Adulto" },
      { time: "18:00", room: "SL Infantil" },
      { time: "19:00", room: "SL Adulto" },
      { time: "19:00", room: "SL Infantil" },
      { time: "20:00", room: "SL Adulto" },
    ],
  },
];

export const DAY_AVAILABILITY = {
  Segunda: ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"],
  Terça: ["08:00", "09:00", "10:00", "11:00"],
  Quarta: ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"],
  Quinta: ["08:00", "09:00", "10:00", "11:00"],
  Sexta: ["08:00", "09:00", "10:00", "11:00"],
};

export const ORIENTATION_SLOTS = [
  { day: "Segunda", time: "15:00", room: "SL Adulto" },
  { day: "Segunda", time: "15:00", room: "SL Infantil" },
  { day: "Segunda", time: "20:00", room: "SL Adulto" },
  { day: "Quarta", time: "20:00", room: "SL Adulto" },
];
