import styles from "./loading.module.css";

export default function Loading() {
  return (
    <section
      className={styles.container}
      role="status"
      aria-live="polite"
    >
      <div className={styles.spinner} />

      <h2>Загружаем информацию о рейсе</h2>

      <p>
        Получаем маршрут, расписание и сведения о судне.
      </p>
    </section>
  );
}
