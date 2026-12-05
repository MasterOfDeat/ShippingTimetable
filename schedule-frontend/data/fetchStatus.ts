import type { FetchStatusItem } from "../lib/api";

export const fetchStatus: FetchStatusItem[] = [
  {
    carrier: "MSC",
    origin: "CNSHA",
    destination: "NLRTM",
    lastAttemptAt: "2026-11-15T06:00:00Z",
    lastSuccessAt: "2026-11-15T06:00:00Z",
    lastStatus: "OK",
    lastMessage: null,
  },
  {
    carrier: "EVERGREEN",
    origin: "CNNGB",
    destination: "NLRTM",
    lastAttemptAt: "2026-11-15T06:00:00Z",
    lastSuccessAt: "2026-11-10T06:00:00Z",
    lastStatus: "ERROR",
    lastMessage: "Ошибка получения расписания",
  },
  {
    carrier: "ONE",
    origin: "CNSHA",
    destination: "NLRTM",
    lastAttemptAt: "2026-11-15T06:00:00Z",
    lastSuccessAt: "2026-11-15T06:00:00Z",
    lastStatus: "EMPTY",
    lastMessage: null,
  },
  {
    carrier: "WANHAI",
    origin: "CNSHA",
    destination: "USLAX",
    lastAttemptAt: "2026-11-15T06:00:00Z",
    lastSuccessAt: null,
    lastStatus: "BLOCKED",
    lastMessage: "Источник временно недоступен",
  },
  {
    carrier: "EVERGREEN",
    origin: "CNSHA",
    destination: "NLRTM",
    lastAttemptAt: "2026-11-15T06:00:00Z",
    lastSuccessAt: "2026-11-15T06:00:00Z",
    lastStatus: "OK",
    lastMessage: null,
  },
];
