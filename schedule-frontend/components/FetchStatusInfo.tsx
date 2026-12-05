import type { FetchStatusItem } from "../lib/api";
import styles from "./FetchStatusInfo.module.css";
import { isStale } from "../utils/dateUtils";

interface FetchStatusInfoProps {
  items: FetchStatusItem[];
}

function formatDate(value: string | null): string {
  if (!value || !Number.isFinite(Date.parse(value))) {
    return "Нет данных";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function getStatusInfo(item: FetchStatusItem) {
  switch (item.lastStatus) {
    case "OK":
      if (!item.lastSuccessAt) {
        return {
          text: "Время последнего успешного обновления неизвестно",
          className: styles.warning,
        };
      }

      if (isStale(item.lastSuccessAt)) {
        return {
          text: `Данные могут быть устаревшими. Последнее обновление: ${formatDate(item.lastSuccessAt)}`,
          className: styles.warning,
        };
      }

      return {
        text: `Данные обновлены: ${formatDate(item.lastSuccessAt)}`,
        className: styles.ok,
      };

    case "EMPTY":
      return {
        text: "При последнем обновлении рейсы не найдены",
        className: styles.warning,
      };

    case "ERROR":
      return {
        text: item.lastSuccessAt
          ? `Не удалось обновить расписание. Последнее успешное обновление: ${formatDate(item.lastSuccessAt)}. Данные могут быть устаревшими`
          : "Не удалось обновить расписание. Время успешного обновления неизвестно",
        className: styles.error,
      };

    case "BLOCKED":
      return {
        text: item.lastSuccessAt
          ? `Источник временно недоступен. Данные от ${formatDate(item.lastSuccessAt)} могут быть устаревшими`
          : "Источник временно недоступен. Актуальность данных неизвестна",
        className: styles.warning,
      };
  }
}

export default function FetchStatusInfo({ items }: FetchStatusInfoProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <details className={styles.container}>
      <summary className={styles.title}>Актуальность расписаний</summary>

      <ul className={styles.list}>
        {items.map((item) => {
          const status = getStatusInfo(item);

          return (
            <li
              key={`${item.carrier}-${item.origin}-${item.destination}`}
              className={styles.item}
            >
              <span className={styles.carrier}>{item.carrier}</span>
              <span className={status.className}>{status.text}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
