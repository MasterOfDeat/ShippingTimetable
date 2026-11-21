
"use client";

import { useEffect } from "react";
import Link from "next/link";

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
    console.error(
      "Ошибка загрузки информации о рейсе:",
      error,
    );
  }, [error]);

  return (
    <section className={styles.container} role="alert">
      <div className={styles.icon}>!</div>

      <h2>Не удалось загрузить информацию о рейсе</h2>

      <p>
        Возникла ошибка при получении данных.
        Попробуйте повторить запрос.
      </p>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.retryButton}
          onClick={() => reset()}
        >
          Повторить попытку
        </button>

        <Link href="/search" className={styles.backButton}>
          Вернуться к поиску
        </Link>
      </div>
    </section>
  );
}
