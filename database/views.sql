-- Представления (VIEW) для API. Это сохранённые запросы: выглядят как таблицы,
-- данные берут из наших таблиц в момент запроса. Можно выполнять повторно —
-- CREATE OR REPLACE просто обновит представление.


-- 1. latest_sailings — каждый рейс один раз, по ПОСЛЕДНЕМУ снимку.
--    Колонка sailing — готовый JSON в формате format_reisa.md (v0.2) + id, status, firstSeenAt, lastSeenAt.
--    Для экрана поиска «из порта А в порт Б».
CREATE OR REPLACE VIEW latest_sailings AS
SELECT
    s.id,
    s.carrier,
    s.origin,
    s.destination,
    s.status,                       -- ACTIVE или NOT_IN_LATEST
    s.first_seen_at,
    s.last_seen_at,
    o.observed_at,                  -- когда сделан последний снимок
    o.departure_local,
    o.arrival_local,
    o.transit_days,
    o.transshipments,
    o.data || jsonb_build_object(
        'id', s.id::text,
        'status', s.status,
        'firstSeenAt', to_char(s.first_seen_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        'lastSeenAt',  to_char(s.last_seen_at  AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    ) AS sailing
FROM sailings s
JOIN LATERAL (
    -- для каждого рейса — один самый свежий снимок
    SELECT *
    FROM sailing_observations o
    WHERE o.sailing_id = s.id
    ORDER BY o.observed_at DESC, o.id DESC
    LIMIT 1
) o ON true;


-- 2. sailing_history — все снимки рейса по времени: как менялись даты.
--    arrival_changed / departure_changed = true, если дата отличается от ПРЕДЫДУЩЕГО снимка.
--    Для экрана «история ETA» конкретного рейса (WHERE sailing_id = ...).
CREATE OR REPLACE VIEW sailing_history AS
SELECT
    o.sailing_id,
    o.observed_at,
    o.fetch_run_id,
    o.departure_local,
    o.arrival_local,
    o.data -> 'departure' AS departure,      -- полный объект DateTime (local, utcOffset, precision)
    o.data -> 'arrival'   AS arrival,
    o.data -> 'cutoffs'   AS cutoffs,
    LAG(o.departure_local) OVER w AS prev_departure_local,
    LAG(o.arrival_local)   OVER w AS prev_arrival_local,
    COALESCE(o.departure_local <> LAG(o.departure_local) OVER w, false) AS departure_changed,
    COALESCE(o.arrival_local   <> LAG(o.arrival_local)   OVER w, false) AS arrival_changed,
    -- Предыдущие даты полным объектом DateTime (local, utcOffset, precision) — для API.
    -- Добавлены в конец: CREATE OR REPLACE VIEW разрешает только дописывать колонки.
    LAG(o.data -> 'departure') OVER w AS prev_departure,
    LAG(o.data -> 'arrival')   OVER w AS prev_arrival
FROM sailing_observations o
WHERE o.sailing_id IS NOT NULL
WINDOW w AS (PARTITION BY o.sailing_id ORDER BY o.observed_at, o.id);


-- 3. fetch_status — свежесть данных по каждой линии и направлению (FetchStatus из формата).
--    last_success_at — последний запуск со статусом OK или EMPTY (линия ответила).
--    Если last_status = ERROR или BLOCKED — данные линии устарели, показываем «данные от last_success_at».
CREATE OR REPLACE VIEW fetch_status AS
SELECT DISTINCT ON (r.carrier, r.origin, r.destination)
    r.carrier,
    r.origin,
    r.destination,
    r.finished_at AS last_attempt_at,
    r.status      AS last_status,
    r.message     AS last_message,
    (SELECT max(r2.finished_at)
     FROM fetch_runs r2
     WHERE r2.carrier = r.carrier
       AND r2.origin = r.origin
       AND r2.destination = r.destination
       AND r2.status IN ('OK', 'EMPTY')) AS last_success_at
FROM fetch_runs r
ORDER BY r.carrier, r.origin, r.destination, r.id DESC;


-- 4. ports — порты, между которыми есть рейсы: код, название, страна.
--    Для поиска порта по названию или коду (GET /api/ports?q=sha).
--    Берутся только порты отправления и назначения, порты пересадки сюда не попадают.
CREATE OR REPLACE VIEW ports AS
SELECT DISTINCT ON (code)
    code,
    name,
    country
FROM (
    SELECT sailing -> 'origin' ->> 'code'      AS code,
           sailing -> 'origin' ->> 'name'      AS name,
           sailing -> 'origin' ->> 'country'   AS country
    FROM latest_sailings
    UNION ALL
    SELECT sailing -> 'destination' ->> 'code',
           sailing -> 'destination' ->> 'name',
           sailing -> 'destination' ->> 'country'
    FROM latest_sailings
) p
WHERE code IS NOT NULL
ORDER BY code, (country IS NULL), name;   -- если у порта разные варианты — берём тот, где есть страна