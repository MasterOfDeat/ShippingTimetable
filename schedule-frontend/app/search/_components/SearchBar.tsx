
"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import PortAutocomplete from "./PortAutocomplete";
import DateRangePicker from "./DateRangePicker";
import styles from "./SearchBar.module.css";

export default function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentOrigin = searchParams.get("origin") ?? "";
  const currentDestination = searchParams.get("destination") ?? "";

  const currentDateFrom = searchParams.get("dateFrom") ?? "";
  const currentDateTo = searchParams.get("dateTo") ?? "";

  const currentArrivalFrom = searchParams.get("arrivalFrom") ?? "";
  const currentArrivalTo = searchParams.get("arrivalTo") ?? "";

  const [origin, setOrigin] = useState(currentOrigin);
  const [destination, setDestination] = useState(currentDestination);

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

    const params = new URLSearchParams(searchParams.toString());

    params.set("origin", origin);
    params.set("destination", destination);

    if (
      origin !== currentOrigin ||
      destination !== currentDestination
    ) {
      params.delete("carrier");
    }

    setOrDelete(params, "dateFrom", dateFrom);
    setOrDelete(params, "dateTo", dateTo);

    setOrDelete(params, "arrivalFrom", arrivalFrom);
    setOrDelete(params, "arrivalTo", arrivalTo);

    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  }

  return (
    <form className={styles.searchBar} onSubmit={handleSubmit}>
      <div className={styles.portsGroup}>
        <div className={styles.field}>
          <PortAutocomplete
            id="searchOrigin"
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
            id="searchDestination"
            name="destination"
            label="Куда"
            initialCode={destination}
            onSelect={setDestination}
          />
        </div>
      </div>

      <div className={styles.field}>
        <DateRangePicker
          key={`departure-${currentDateFrom}-${currentDateTo}`}
          label="Период отправления"
          fromName="dateFrom"
          toName="dateTo"
          initialFrom={currentDateFrom}
          initialTo={currentDateTo}
        />
      </div>

      <div className={styles.field}>
        <DateRangePicker
          key={`arrival-${currentArrivalFrom}-${currentArrivalTo}`}
          label="Период прибытия"
          fromName="arrivalFrom"
          toName="arrivalTo"
          initialFrom={currentArrivalFrom}
          initialTo={currentArrivalTo}
        />
      </div>

      <button type="submit" className={styles.searchButton}>
        Найти
      </button>
    </form>
  );
}

function setOrDelete(
  params: URLSearchParams,
  name: string,
  value: string
) {
  if (value) {
    params.set(name, value);
  } else {
    params.delete(name);
  }
}
