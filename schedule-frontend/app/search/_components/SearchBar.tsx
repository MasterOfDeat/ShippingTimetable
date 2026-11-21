
"use client";

import { useState } from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import PortAutocomplete from "./PortAutocomplete";
import styles from "./SearchBar.module.css";

export default function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentOrigin = searchParams.get("origin") ?? "";
  const currentDestination =
    searchParams.get("destination") ?? "";
  const currentDateFrom =
    searchParams.get("dateFrom") ?? "";
  const currentDateTo = searchParams.get("dateTo") ?? "";

  const [origin, setOrigin] = useState(currentOrigin);
  const [destination, setDestination] =
    useState(currentDestination);

  function swapPorts() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleSubmit(
    event: React.SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!origin || !destination) {
      alert("Выберите порты из списка подсказок.");
      return;
    }

    if (origin === destination) {
      alert(
        "Порты отправления и назначения должны отличаться.",
      );
      return;
    }

    const formData = new FormData(event.currentTarget);

    const dateFrom =
      formData.get("dateFrom")?.toString() ?? "";
    const dateTo =
      formData.get("dateTo")?.toString() ?? "";

    if (dateFrom && dateTo && dateFrom > dateTo) {
      alert(
        "Дата окончания периода не может быть раньше даты начала.",
      );
      return;
    }

    const params = new URLSearchParams(
      searchParams.toString(),
    );

    params.set("origin", origin);
    params.set("destination", destination);

    setOrDelete(params, "dateFrom", dateFrom);
    setOrDelete(params, "dateTo", dateTo);

    params.delete("page");

    router.replace(
      `${pathname}?${params.toString()}`,
      { scroll: false },
    );
  }

  return (
    <form
      className={styles.searchBar}
      onSubmit={handleSubmit}
    >
      <div className={styles.portsGroup}>
        <div className={styles.field}>
          <PortAutocomplete
            key={`origin-${origin}`}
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
            key={`destination-${destination}`}
            id="searchDestination"
            name="destination"
            label="Куда"
            initialCode={destination}
            onSelect={setDestination}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="searchDateFrom">
          Дата с
        </label>
        <input
          id="searchDateFrom"
          name="dateFrom"
          type="date"
          defaultValue={currentDateFrom}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="searchDateTo">
          Дата по
        </label>
        <input
          id="searchDateTo"
          name="dateTo"
          type="date"
          min={currentDateFrom || undefined}
          defaultValue={currentDateTo}
        />
      </div>

      <button
        type="submit"
        className={styles.searchButton}
      >
        Найти
      </button>
    </form>
  );
}

function setOrDelete(
  params: URLSearchParams,
  name: string,
  value: string,
) {
  if (value) {
    params.set(name, value);
  } else {
    params.delete(name);
  }
}
