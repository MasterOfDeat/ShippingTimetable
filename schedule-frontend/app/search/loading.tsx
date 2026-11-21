import styles from "./loading.module.css";

export default function Loading() {
  return (
    <section
      className={styles.container}
      role="status"
      aria-live="polite"
    >
      <div className={styles.spinner} />

      <h2>Загружаем расписание</h2>

      <p>
        Пожалуйста, подождите.
        Ищем подходящие морские рейсы.
      </p>
    </section>
  );
}
