export const CATEGORIES: Record<string, string> = {
  local: "Liga / local",
  challenge: "League Challenge",
  cup: "League Cup",
  regional: "Regional",
  international: "Internacional",
  worlds: "Mundial",
  online: "Online",
  other: "Otro",
};

export const FORMATS: Record<string, string> = {
  standard: "Estándar",
  expanded: "Expandido",
  glc: "GLC",
  other: "Otro",
};

const dateFmt = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Formatea una fecha `YYYY-MM-DD` sin corrimientos de zona horaria. */
export function formatDate(day: string) {
  return dateFmt.format(new Date(`${day}T00:00:00Z`));
}

export function pct(value: number | null) {
  return value === null ? "—" : `${Math.round(value * 100)}%`;
}
