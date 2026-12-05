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
export function getPortFullName(code: string, apiName?: string): string {
  const russian = ports[code];
  const english = apiName || portsEnglish[code];

  if (russian && english && russian !== english) {
    return `${russian} — ${english} (${code})`;
  }

  const name = russian || english;

  return name ? `${name} (${code})` : code;
}

export function getPortDisplayName(
  code: string,
  apiName: string,
): string {
  const russian = ports[code];

  if (russian && apiName && russian !== apiName) {
    return `${russian} — ${apiName}`;
  }

  return russian || apiName || code;
}