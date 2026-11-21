
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

export default function Pagination({
  currentPage,
  totalPages,
}: PaginationProps) {
  const searchParams = useSearchParams();

  if (totalPages <= 1) {
    return null;
  }

  function getPageUrl(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    return `/search?${params.toString()}`;
  }

  const pages = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      page === 1 ||
      page === totalPages ||
      Math.abs(page - currentPage) <= 2,
  );

  return (
    <nav
      className={styles.pagination}
      aria-label="Страницы результатов"
    >
      {currentPage > 1 && (
        <Link
          href={getPageUrl(currentPage - 1)}
          className={styles.pageButton}
          scroll={false}
        >
          ← Назад
        </Link>
      )}

      {pages.map((page, index) => (
        <span key={page}>
          {index > 0 && page - pages[index - 1] > 1 && (
            <span className={styles.ellipsis}>…</span>
          )}

          <Link
            href={getPageUrl(page)}
            className={`${styles.pageButton} ${
              page === currentPage ? styles.active : ""
            }`}
            aria-current={
              page === currentPage ? "page" : undefined
            }
            scroll={false}
          >
            {page}
          </Link>
        </span>
      ))}

      {currentPage < totalPages && (
        <Link
          href={getPageUrl(currentPage + 1)}
          className={styles.pageButton}
          scroll={false}
        >
          Далее →
        </Link>
      )}
    </nav>
  );
}
