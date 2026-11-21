
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import PortAutocomplete from "./search/_components/PortAutocomplete";
import styles from "./page.module.css";

type Props = {
  initialOrigin?: string;
  initialDestination?: string;
  initialDateFrom?: string;
  initialDateTo?: string;
};

export default function HomeSearchForm({
  initialOrigin = "",
  initialDestination = "",
  initialDateFrom = "",
  initialDateTo = "",
}: Props) {
  const router = useRouter();

  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [dateFrom, setDateFrom] = useState(initialDateFrom);
  const [dateTo, setDateTo] = useState(initialDateTo);

  function swapPorts() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!origin || !destination) {
      alert("Выберите порты из списка подсказок.");
      return;
    }

    if (origin === destination) {
      alert("Порты отправления и назначения должны отличаться.");
      return;
    }

    if (dateFrom && dateTo && dateFrom > dateTo) {
      alert("Дата окончания периода не может быть раньше даты начала.");
      return;
    }

    const params = new URLSearchParams({
      origin,
      destination,
    });

    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    router.push(`/search?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <div className={styles.portsGroup}>
          <div className={styles.field}>
            <PortAutocomplete
              key={`origin-${origin}`}
              id="departurePort"
              name="origin"
              label="Откуда"
              initialCode={origin}
              onSelect={setOrigin}
            />
          </div>

          <button
            type="button"
            className={styles.swapButton}
            onClick={swapPorts}
            aria-label="Поменять порты местами"
            title="Поменять порты местами"
          >
            ⇄
          </button>

          <div className={styles.field}>
            <PortAutocomplete
              key={`destination-${destination}`}
              id="arrivalPort"
              name="destination"
              label="Куда"
              initialCode={destination}
              onSelect={setDestination}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="dateFrom">Дата с</label>
          <input
            id="dateFrom"
            name="dateFrom"
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="dateTo">Дата по</label>
          <input
            id="dateTo"
            name="dateTo"
            type="date"
            min={dateFrom || undefined}
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
          />
        </div>
      </div>

      <div className={styles.searchFooter}>
        <button type="submit">Найти рейсы</button>
      </div>
    </form>
  );
}
