export function formatDate(date) {
  if (!date) return "-";

  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

export function createWhatsAppLink(phone) {
  const cleanPhone = phone.replace(/\D/g, "");

  if (cleanPhone.startsWith("55")) {
    return `https://wa.me/${cleanPhone}`;
  }

  return `https://wa.me/55${cleanPhone}`;
}

export function formatWhatsapp(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 2) {
    return digits ? `(${digits}` : "";
  }

  if (digits.length <= 3) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(3)}`;
}

export function sanitizeText(value, maxLength = 1000) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function renderStatusDot(status) {
  const colorClass = {
    Paciente: "dot-green",
    "Não confirmado": "dot-yellow",
    Cancelado: "dot-red",
    Arquivado: "dot-red",
    "Em espera": "dot-orange",
  }[status] || "dot-orange";

  return `<span class="status-dot ${colorClass}"></span>`;
}

export function setSectionVisibility(sections, sectionId) {
  sections.forEach((section) => {
    section.classList.toggle("hidden", section.id !== sectionId);
  });
}
