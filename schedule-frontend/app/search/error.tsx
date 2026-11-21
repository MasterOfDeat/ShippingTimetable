
"use client";

import { useEffect } from "react";

import styles from "./error.module.css";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorProps) {
  useEffect(() => {
    console.error("Ошибка загрузки рейсов:", error);
  }, [error]);

  return (
    <section
      className={styles.container}
      role="alert"
    >
      <div className={styles.icon}>
        !
      </div>

      <h2>Не удалось загрузить расписание</h2>

      <p>
        Возникла ошибка при получении данных.
        Проверьте подключение к интернету
        или попробуйте повторить запрос.
      </p>

      <button
        type="button"
        className={styles.retryButton}
        onClick={() => reset()}
      >
        Повторить попытку
      </button>
    </section>
  );
}
