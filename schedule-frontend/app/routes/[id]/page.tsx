import Link from "next/link";
import { notFound } from "next/navigation";

import { getSailingById } from "../../../lib/api";

import {
  formatSailingDateTime,
  formatTransshipments,
} from "../../../utils/sailingFormat";

import styles from "./page.module.css";

type SearchParams = {
  origin?: string;
  destination?: string;
  dateFrom?: string;
  dateTo?: string;
  carrier?: string;
  transshipments?: string;
  maxDuration?: string;
  sort?: string;
  order?: string;
};

type RoutePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
};

const legModeNames: Record<string, string> = {
  VESSEL: "Морское судно",
  FEEDER: "Фидерное судно",
  BARGE: "Баржа",
  RAIL: "Железная дорога",
  TRUCK: "Автомобиль",
};

const cutoffNames: Record<string, string> = {
  CY: "Приём контейнера (CY)",
  SI: "Инструкции (SI)",
  VGM: "Подтверждение веса (VGM)",
  DG: "Опасный груз (DG)",
  REEFER: "Рефрижераторный груз",
  DOC: "Документы",
  OTHER: "Другой срок",
};

export default async function RoutePage({
  params,
  searchParams,
}: RoutePageProps) {
  const { id } = await params;
  const query = await searchParams;

  const backParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      backParams.set(key, value);
    }
  });

  const backUrl = backParams.toString()
    ? `/search?${backParams.toString()}`
    : "/search";

  const sailing = await getSailingById(id);

  if (!sailing) {
    notFound();
  }

  const departure = formatSailingDateTime(sailing.departure);
  const arrival = formatSailingDateTime(sailing.arrival);

  return (
    <section className={styles.page}>
      <div className={styles.breadcrumbs}>
        <Link href="/">Главная</Link>
        <span>—</span>
        <Link href="/#search">Поиск рейсов</Link>
        <span>—</span>
        <Link href={backUrl}>Результаты поиска</Link>
        <span>—</span>
        <span>Рейс {sailing.id}</span>
      </div>

      <div className={styles.header}>
        <div>
          <span className={styles.carrier}>
            {sailing.carrier.name}
          </span>

          <h1>
            {sailing.origin.name}
            <span> → </span>
            {sailing.destination.name}
          </h1>

          <p className={styles.codes}>
            {sailing.origin.code} → {sailing.destination.code}
          </p>

          <p>Подробная информация о выбранном рейсе</p>
        </div>

        <span
          className={
            sailing.transshipments === 0
              ? styles.direct
              : styles.transfer
          }
        >
          {formatTransshipments(sailing.transshipments)}
        </span>
      </div>

      <div className={styles.routeCard}>
        <div className={styles.point}>
          <span className={styles.label}>Отправление</span>

          <strong>{departure.date}</strong>

          {departure.time && (
            <span className={styles.time}>
              {departure.time}
            </span>
          )}

          <span className={styles.port}>
            {sailing.origin.name}
            <small>{sailing.origin.code}</small>
          </span>
        </div>

        <div className={styles.routeLine}>
          <span />
          <div />
          <span />
        </div>

        <div className={`${styles.point} ${styles.arrival}`}>
          <span className={styles.label}>Прибытие</span>

          <strong>{arrival.date}</strong>

          {arrival.time && (
            <span className={styles.time}>
              {arrival.time}
            </span>
          )}

          <span className={styles.port}>
            {sailing.destination.name}
            <small>{sailing.destination.code}</small>
          </span>
        </div>
      </div>

      <div className={styles.detailsGrid}>
        <div className={styles.detail}>
          <span>Линия</span>
          <strong>{sailing.carrier.name}</strong>
        </div>

        <div className={styles.detail}>
          <span>Длительность</span>
          <strong>{sailing.transitDays} дн.</strong>
        </div>

        <div className={styles.detail}>
          <span>Пересадки</span>
          <strong>
            {sailing.transshipments === 0
              ? "Нет"
              : sailing.transshipments}
          </strong>
        </div>

        <div className={styles.detail}>
          <span>Статус</span>
          <strong>
            {sailing.status === "ACTIVE"
              ? "Активен"
              : "Не найден в последнем обновлении"}
          </strong>
        </div>

        <div className={styles.detail}>
          <span>Судно</span>
          <strong>
            {sailing.vessel.name || "Не указано"}
          </strong>
        </div>

        {sailing.voyage && (
          <div className={styles.detail}>
            <span>Номер рейса судна</span>
            <strong>{sailing.voyage}</strong>
          </div>
        )}

        {(sailing.service.name || sailing.service.code) && (
          <div className={styles.detail}>
            <span>Сервис</span>
            <strong>
              {sailing.service.name || sailing.service.code}
            </strong>
          </div>
        )}

        {sailing.vessel.imo && (
          <div className={styles.detail}>
            <span>IMO судна</span>
            <strong>{sailing.vessel.imo}</strong>
          </div>
        )}
      </div>

      {sailing.legs.length > 0 && (
        <section className={styles.extraSection}>
          <h2 className={styles.sectionTitle}>
            Участки маршрута
          </h2>

          <div className={styles.extraGrid}>
            {[...sailing.legs]
              .sort((a, b) => a.sequence - b.sequence)
              .map((leg) => {
                const legDeparture = leg.departure
                  ? formatSailingDateTime(leg.departure)
                  : null;

                const legArrival = leg.arrival
                  ? formatSailingDateTime(leg.arrival)
                  : null;

                return (
                  <div
                    className={styles.legCard}
                    key={leg.sequence}
                  >
                    <span className={styles.legNumber}>
                      Участок {leg.sequence}
                    </span>

                    <strong className={styles.legRoute}>
                      {leg.from.name} → {leg.to.name}
                    </strong>

                    <span className={styles.legMeta}>
                      {leg.from.code} → {leg.to.code}
                    </span>

                    <span className={styles.legMeta}>
                      Тип перевозки:{" "}
                      {legModeNames[leg.mode] || leg.mode}
                    </span>

                    {legDeparture && (
                      <span className={styles.legMeta}>
                        Отправление: {legDeparture.date}
                        {legDeparture.time
                          ? `, ${legDeparture.time}`
                          : ""}
                      </span>
                    )}

                    {legArrival && (
                      <span className={styles.legMeta}>
                        Прибытие: {legArrival.date}
                        {legArrival.time
                          ? `, ${legArrival.time}`
                          : ""}
                      </span>
                    )}

                    {leg.vessel?.name && (
                      <span className={styles.legMeta}>
                        Судно: {leg.vessel.name}
                      </span>
                    )}

                    {leg.voyage && (
                      <span className={styles.legMeta}>
                        Номер рейса: {leg.voyage}
                      </span>
                    )}
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {sailing.cutoffs.length > 0 && (
        <section className={styles.extraSection}>
          <h2 className={styles.sectionTitle}>
            Сроки сдачи груза
          </h2>

          <div className={styles.extraGrid}>
            {sailing.cutoffs.map((cutoff, index) => {
              const formatted = formatSailingDateTime(cutoff.at);

              return (
                <div
                  className={styles.cutoffCard}
                  key={`${cutoff.type}-${index}`}
                >
                  <span className={styles.cutoffType}>
                    {cutoffNames[cutoff.type] || cutoff.type}
                  </span>

                  <strong className={styles.cutoffDate}>
                    {formatted.date}
                    {formatted.time
                      ? `, ${formatted.time}`
                      : ""}
                  </strong>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Link href={backUrl} className={styles.backButton}>
        ← Вернуться к результатам
      </Link>
    </section>
  );
}
