import Link from "next/link";

import { getSailings, getFetchStatus } from "../../lib/api";
import FetchStatusInfo from "../../components/FetchStatusInfo";
import { sailings as mockSailings } from "../../data/sailings";

import RouteCard from "../../components/RouteCard";

import SearchBar from "./_components/SearchBar";
import SortControls from "./_components/SortControls";
import FilterControls from "./_components/FilterControls";
import Pagination from "./_components/Pagination";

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
  page?: string;
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  // Текущая страница результатов
  const requestedPage = Number(params.page ?? "1");

  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  // Параметры поиска
  const {
    origin,
    destination,
    dateFrom,
    dateTo,
    carrier,
    transshipments,
    maxDuration,
    sort = "departure",
    order = "asc",
  } = params;

  // Сортировка
  const sortBy = sort === "arrival" || sort === "duration" ? sort : "departure";

  const sortOrder = order === "desc" ? "desc" : "asc";

  // Максимальная длительность перевозки
  const durationNumber = maxDuration ? Number(maxDuration) : undefined;

  const validMaxDuration =
    durationNumber !== undefined &&
    Number.isFinite(durationNumber) &&
    durationNumber > 0
      ? durationNumber
      : undefined;

  // Проверяем, подключён ли backend
  const isMockMode = !process.env.API_BASE_URL;

  // По умолчанию показываем рейсы с отправлением от сегодняшнего дня
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const effectiveDateFrom = dateFrom || (isMockMode ? "" : today);

  // Получаем рейсы через API-клиент
  const response = await getSailings({
    origin,
    destination,
    dateFrom: effectiveDateFrom,
    dateTo,
    carrier,
    transfers:
      transshipments === "direct"
        ? "direct"
        : transshipments === "withTransfers"
          ? "with"
          : "any",
    maxDuration: validMaxDuration,
    sortBy,
    sortOrder,
    page: currentPage,
    pageSize: 10,
  });

  const fetchStatusResponse = await getFetchStatus();

  const allStatuses = fetchStatusResponse.items;

  // Направления, обновлявшиеся за последние 3 дня
  const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000;

  const recentStatuses = allStatuses.filter((item) => {
    if (!item.lastAttemptAt) return false;

    return new Date(item.lastAttemptAt).getTime() >= threeDaysAgo;
  });

  const availableStatuses =
    recentStatuses.length > 0 ? recentStatuses : allStatuses;

  const directionStatuses = availableStatuses.filter(
    (item) => item.origin === origin && item.destination === destination,
  );

  // Основные параметры поиска
  const searchQueryParams = new URLSearchParams();

  if (origin) {
    searchQueryParams.set("origin", origin);
  }

  if (destination) {
    searchQueryParams.set("destination", destination);
  }

  searchQueryParams.set("dateFrom", effectiveDateFrom);

  if (dateTo) {
    searchQueryParams.set("dateTo", dateTo);
  }

  // Все параметры результатов поиска
  const resultsQueryParams = new URLSearchParams(searchQueryParams);

  if (carrier) {
    resultsQueryParams.set("carrier", carrier);
  }

  if (transshipments) {
    resultsQueryParams.set("transshipments", transshipments);
  }

  if (maxDuration) {
    resultsQueryParams.set("maxDuration", maxDuration);
  }

  resultsQueryParams.set("sort", sortBy);
  resultsQueryParams.set("order", sortOrder);

  if (currentPage > 1) {
    resultsQueryParams.set("page", String(currentPage));
  }

  const resultsQuery = resultsQueryParams.toString();

  const resultsUrl = resultsQuery ? `/search?${resultsQuery}` : "/search";

  // Список перевозчиков для фильтров
  const carriers = [
    ...new Set(
      isMockMode
        ? mockSailings.map((sailing) => sailing.carrier.code)
        : directionStatuses.map((item) => item.carrier),
    ),
  ].sort();

  // Количество найденных рейсов
  const resultsCount = response.total;

  return (
    <section className={styles.results}>
      {/* Навигационная цепочка */}
      <div className={styles.breadcrumbs}>
        <Link href="/">Главная</Link>

        <span>—</span>

        <Link href="/#search">Поиск рейсов</Link>

        <span>—</span>

        <Link href={resultsUrl}>Результаты поиска</Link>
      </div>

      {/* Форма поиска */}
      <SearchBar />

      <div className={styles.searchLayout}>
        {/* Фильтры */}
        <FilterControls carriers={carriers} resultsCount={resultsCount} />

        {/* Результаты поиска */}
        <div className={styles.resultsColumn}>
          <FetchStatusInfo items={directionStatuses} />

          <SortControls />

          {response.items.length === 0 ? (
            <div className={styles.empty}>
              <h2>Рейсы не найдены</h2>

              <p>Попробуйте изменить параметры поиска или фильтры.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {response.items.map((sailing) => (
                <RouteCard
                  key={sailing.id}
                  sailing={sailing}
                  searchQuery={resultsQuery}
                />
              ))}
            </div>
          )}

          {/* Пагинация под карточками рейсов */}
          <Pagination
            currentPage={response.page}
            totalPages={response.totalPages}
          />
        </div>
      </div>
    </section>
  );
}
