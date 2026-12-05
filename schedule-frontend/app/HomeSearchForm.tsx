
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import PortAutocomplete from "./search/_components/PortAutocomplete";
import DateRangePicker from "./search/_components/DateRangePicker";
import styles from "./page.module.css";

type Props = {
  initialOrigin?: string;
  initialDestination?: string;
  initialDateFrom?: string;
  initialDateTo?: string;
  initialArrivalFrom?: string;
  initialArrivalTo?: string;
};

export default function HomeSearchForm({
  initialOrigin = "",
  initialDestination = "",
  initialDateFrom = "",
  initialDateTo = "",
  initialArrivalFrom = "",
  initialArrivalTo = "",
}: Props) {
  const router = useRouter();

  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);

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

    const formData = new FormData(event.currentTarget);

    const dateFrom = formData.get("dateFrom")?.toString() ?? "";
    const dateTo = formData.get("dateTo")?.toString() ?? "";

    const arrivalFrom = formData.get("arrivalFrom")?.toString() ?? "";
    const arrivalTo = formData.get("arrivalTo")?.toString() ?? "";

    if (dateFrom && dateTo && dateFrom > dateTo) {
      alert("Некорректный период отправления.");
      return;
    }

    if (arrivalFrom && arrivalTo && arrivalFrom > arrivalTo) {
      alert("Некорректный период прибытия.");
      return;
    }

    const params = new URLSearchParams({
      origin,
      destination,
    });

    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    if (arrivalFrom) params.set("arrivalFrom", arrivalFrom);
    if (arrivalTo) params.set("arrivalTo", arrivalTo);

    router.push(`/search?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <div className={styles.portsGroup}>
          <div className={styles.field}>
            <PortAutocomplete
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
              id="arrivalPort"
              name="destination"
              label="Куда"
              initialCode={destination}
              onSelect={setDestination}
            />
          </div>
        </div>

        <div className={styles.field}>
          <DateRangePicker
            label="Период отправления"
            fromName="dateFrom"
            toName="dateTo"
            initialFrom={initialDateFrom}
            initialTo={initialDateTo}
          />
        </div>

        <div className={styles.field}>
          <DateRangePicker
            label="Период прибытия"
            fromName="arrivalFrom"
            toName="arrivalTo"
            initialFrom={initialArrivalFrom}
            initialTo={initialArrivalTo}
          />
        </div>
      </div>

      <div className={styles.searchFooter}>
        <button type="submit">Найти рейсы</button>
      </div>
    </form>
  );
}
