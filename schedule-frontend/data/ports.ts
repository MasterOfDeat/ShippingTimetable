export const ports: Record<string, string> = {
  CNSHA: "Шанхай",
  CNNGB: "Нинбо",
  NLRTM: "Роттердам",
  USLAX: "Лос-Анджелес",
};

export const portsEnglish: Record<string, string> = {
  CNSHA: "Shanghai",
  CNNGB: "Ningbo",
  NLRTM: "Rotterdam",
  USLAX: "Los Angeles",
};

// Короткое название на русском
export function getPortName(code: string): string {
  return ports[code] ?? code;
}

// Полное название: русский — английский (код)
export function getPortFullName(code: string): string {
  const russian = ports[code];
  const english = portsEnglish[code];

  if (russian && english) {
    return `${russian} — ${english} (${code})`;
  }

  return russian ?? english
    ? `${russian ?? english} (${code})`
    : code;
}