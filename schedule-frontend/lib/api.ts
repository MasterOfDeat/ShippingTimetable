import type { Sailing } from "../types/sailing";
import { sailings as mockSailings } from "../data/sailings";

const API_BASE_URL = process.env.API_BASE_URL?.replace(/\/+$/, "");

export interface SailingsQuery {
  origin?: string;
  destination?: string;
  dateFrom?: string;
  dateTo?: string;
  carrier?: string;
  transfers?: "any" | "direct" | "with";
  maxDuration?: number;
  sortBy?: "departure" | "arrival" | "duration";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface SailingsResponse {
  items: Sailing[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PortOption {
  code: string;
  name: string;
  country: string | null;
}

export interface PortsResponse {
  items: PortOption[];
}

const mockPorts: PortOption[] = [
  {
    code: "CNSHA",
    name: "Шанхай",
    country: "Китай",
  },
  {
    code: "CNNGB",
    name: "Нинбо",
    country: "Китай",
  },
  {
    code: "NLRTM",
    name: "Роттердам",
    country: "Нидерланды",
  },
];

function normalizePositiveInteger(
  value: number | undefined,
  fallback: number,
): number {
  if (value === undefined || !Number.isFinite(value) || value < 1) {
    return fallback;
  }

  return Math.max(1, Math.floor(value));
}

async function checkResponse(
  response: Response,
  message: string,
): Promise<void> {
  if (response.ok) {
    return;
  }

  let details = "";

  try {
    const data = await response.json();

    if (
      data &&
      typeof data === "object" &&
      "error" in data &&
      data.error &&
      typeof data.error === "object" &&
      "message" in data.error &&
      typeof data.error.message === "string"
    ) {
      details = data.error.message;
    }
  } catch {
    // Сервер мог вернуть ответ без JSON.
  }

  throw new Error(
    `${message} (HTTP ${response.status})${details ? `: ${details}` : ""}`,
  );
}

export async function getSailings(
  query: SailingsQuery = {},
): Promise<SailingsResponse> {
  const page = normalizePositiveInteger(query.page, 1);
  const pageSize = normalizePositiveInteger(query.pageSize, 20);

  if (!API_BASE_URL) {
    const filtered = mockSailings.filter((sailing) => {
      const departureDate = sailing.departure.local.split("T")[0];

      return (
        sailing.status === "ACTIVE" &&
        (!query.origin || sailing.origin.code === query.origin) &&
        (!query.destination ||
          sailing.destination.code === query.destination) &&
        (!query.dateFrom || departureDate >= query.dateFrom) &&
        (!query.dateTo || departureDate <= query.dateTo) &&
        (!query.carrier || sailing.carrier.code === query.carrier) &&
        (!query.transfers ||
          query.transfers === "any" ||
          (query.transfers === "direct" && sailing.transshipments === 0) ||
          (query.transfers === "with" && sailing.transshipments > 0)) &&
        (query.maxDuration === undefined ||
          sailing.transitDays <= query.maxDuration)
      );
    });

    const sortBy = query.sortBy ?? "departure";
    const sortOrder = query.sortOrder ?? "asc";

    const sorted = [...filtered].sort((a, b) => {
      let result: number;

      if (sortBy === "duration") {
        result = a.transitDays - b.transitDays;
      } else if (sortBy === "arrival") {
        result = a.arrival.local.localeCompare(b.arrival.local);
      } else {
        result = a.departure.local.localeCompare(b.departure.local);
      }

      if (result === 0) {
        result = a.id.localeCompare(b.id);
      }

      return sortOrder === "desc" ? -result : result;
    });

    const total = sorted.length;
    const totalPages = Math.ceil(total / pageSize);

    const startIndex = (page - 1) * pageSize;

    return {
      items: sorted.slice(startIndex, startIndex + pageSize),
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  // Реальный backend требует оба порта.
  // Пока маршрут не выбран, возвращаем пустой результат.
  if (!query.origin || !query.destination) {
    return {
      items: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const params = new URLSearchParams();

  params.set("origin", query.origin);
  params.set("destination", query.destination);

  if (query.dateFrom) {
    params.set("dateFrom", query.dateFrom);
  }

  if (query.dateTo) {
    params.set("dateTo", query.dateTo);
  }

  if (query.carrier) {
    params.set("carrier", query.carrier);
  }

  params.set("transfers", query.transfers ?? "any");

  if (query.maxDuration !== undefined) {
    params.set("maxDuration", String(query.maxDuration));
  }

  if (query.sortBy) {
    params.set("sortBy", query.sortBy);
  }

  if (query.sortOrder) {
    params.set("sortOrder", query.sortOrder);
  }

  params.set("page", String(page));
  params.set("pageSize", String(pageSize));

  const response = await fetch(
    `${API_BASE_URL}/api/sailings?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  await checkResponse(response, "Не удалось загрузить расписание");

  return (await response.json()) as SailingsResponse;
}

export async function getSailingById(id: string): Promise<Sailing | null> {
  if (!API_BASE_URL) {
    return mockSailings.find((sailing) => sailing.id === id) ?? null;
  }

  const response = await fetch(
    `${API_BASE_URL}/api/sailings/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
    },
  );

  if (response.status === 404) {
    return null;
  }

  await checkResponse(response, "Не удалось загрузить информацию о рейсе");

  return (await response.json()) as Sailing;
}

export async function getPorts(query = "", limit = 20): Promise<PortsResponse> {
  const safeLimit = normalizePositiveInteger(limit, 20);

  if (!API_BASE_URL) {
    const normalizedQuery = query.trim().toLowerCase();

    const items = mockPorts
      .filter(
        (port) =>
          port.code.toLowerCase().includes(normalizedQuery) ||
          port.name.toLowerCase().includes(normalizedQuery),
      )
      .slice(0, safeLimit);

    return { items };
  }

  const params = new URLSearchParams();

  if (query.trim()) {
    params.set("q", query.trim());
  }

  params.set("limit", String(safeLimit));

  const response = await fetch(
    `${API_BASE_URL}/api/ports?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  await checkResponse(response, "Не удалось загрузить список портов");

  return (await response.json()) as PortsResponse;
}

export interface FetchStatusItem {
  carrier: string;
  origin: string;
  destination: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastStatus: "OK" | "EMPTY" | "ERROR" | "BLOCKED";
  lastMessage: string | null;
}

export interface FetchStatusResponse {
  items: FetchStatusItem[];
}

export async function getFetchStatus(
  origin?: string,
  destination?: string,
  carrier?: string,
): Promise<FetchStatusResponse> {
  if (!API_BASE_URL) {
    return { items: [] };
  }

  const params = new URLSearchParams();

  if (origin) params.set("origin", origin);
  if (destination) params.set("destination", destination);
  if (carrier) params.set("carrier", carrier);

  const response = await fetch(
    `${API_BASE_URL}/api/fetch-status?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  await checkResponse(
    response,
    "Не удалось получить информацию об обновлении расписаний",
  );

  return (await response.json()) as FetchStatusResponse;
}