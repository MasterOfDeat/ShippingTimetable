import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

type QueryParams = Record<string, string | string[] | undefined>;

interface CountRow {
  total: string;
}

interface SailingRow {
  sailing: Record<string, unknown>;
}

@Injectable()
export class SailingsService {
  constructor(private readonly database: DatabaseService) {}

  private validationError(field: string, reason: string): never {
    throw new BadRequestException({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Некорректные параметры запроса',
        details: { field, reason },
      },
    });
  }

  private getString(
    query: QueryParams,
    field: string,
    fallback?: string,
  ): string {
    const value = query[field];

    if (value === undefined) {
      if (fallback !== undefined) return fallback;
      return this.validationError(field, 'Обязательный параметр');
    }

    if (typeof value !== 'string' || value.trim() === '') {
      return this.validationError(field, 'Ожидается непустая строка');
    }

    return value.trim();
  }

  private getInteger(
    query: QueryParams,
    field: string,
    fallback: number,
    min: number,
  ): number {
    const value = query[field];

    if (value === undefined) return fallback;

    if (typeof value !== 'string' || !/^\d+$/.test(value)) {
      return this.validationError(field, 'Ожидается целое число');
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < min) {
      return this.validationError(
        field,
        `Ожидается целое число не меньше ${min}`,
      );
    }

    return parsed;
  }

  private getDate(query: QueryParams, field: string): string | null {
    if (query[field] === undefined) return null;

    const value = this.getString(query, field);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) {
      return this.validationError(field, 'Ожидается YYYY-MM-DD');
    }

    const date = new Date(`${value}T00:00:00Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return this.validationError(field, 'Некорректная дата');
    }

    return value;
  }

  async findAll(query: QueryParams) {
    const origin = this.getString(query, 'origin').toUpperCase();
    const destination = this.getString(query, 'destination').toUpperCase();

    for (const [field, code] of [
      ['origin', origin],
      ['destination', destination],
    ]) {
      if (!/^[A-Z]{2}[A-Z0-9]{3}$/.test(code)) {
        this.validationError(field, 'Ожидается код UN/LOCODE');
      }
    }

    const dateFrom = this.getDate(query, 'dateFrom');
    const dateTo = this.getDate(query, 'dateTo');

    const arrivalFrom = this.getDate(query, 'arrivalFrom');
    const arrivalTo = this.getDate(query, 'arrivalTo');

    if (dateFrom && dateTo && dateFrom > dateTo) {
      this.validationError(
        'dateTo',
        'Дата окончания периода отправления раньше даты начала',
      );
    }

    if (arrivalFrom && arrivalTo && arrivalFrom > arrivalTo) {
      this.validationError(
        'arrivalTo',
        'Дата окончания периода прибытия раньше даты начала',
      );
    }

    const transfers = this.getString(query, 'transfers', 'any');

    if (!['any', 'direct', 'with'].includes(transfers)) {
      this.validationError(
        'transfers',
        'Допустимые значения: any, direct, with',
      );
    }

    const sortBy = this.getString(query, 'sortBy', 'departure');

    const sortColumns: Record<string, string> = {
      departure: 'departure_local',
      arrival: 'arrival_local',
      duration: 'transit_days',
    };

    if (!Object.hasOwn(sortColumns, sortBy)) {
      this.validationError('sortBy', 'Недопустимое поле сортировки');
    }

    const sortOrder = this.getString(query, 'sortOrder', 'asc').toLowerCase();

    if (!['asc', 'desc'].includes(sortOrder)) {
      this.validationError('sortOrder', 'Ожидается asc или desc');
    }

    const status = this.getString(query, 'status', 'ACTIVE');

    if (!['ACTIVE', 'NOT_IN_LATEST'].includes(status)) {
      this.validationError('status', 'Недопустимый статус');
    }

    const carrier =
      query.carrier === undefined
        ? null
        : this.getString(query, 'carrier').toUpperCase();

    const maxDuration =
      query.maxDuration === undefined
        ? null
        : this.getInteger(query, 'maxDuration', 0, 0);

    const page = this.getInteger(query, 'page', 1, 1);
    const pageSize = this.getInteger(query, 'pageSize', 20, 1);

    const offset = (page - 1) * pageSize;

    if (!Number.isSafeInteger(offset)) {
      this.validationError('page', 'Слишком большой номер страницы');
    }

    // Параметризованные условия фильтрации
    const conditions: string[] = [
      'origin = $1',
      'destination = $2',
      'status = $3',
    ];

    const params: unknown[] = [origin, destination, status];

    const addCondition = (sql: string, value: unknown) => {
      params.push(value);
      conditions.push(sql.replace('?', `$${params.length}`));
    };

    // Фильтрация по периоду отправления

    if (dateFrom) {
      addCondition('departure_local::date >= ?::date', dateFrom);
    }

    if (dateTo) {
      addCondition('departure_local::date <= ?::date', dateTo);
    }

    // Фильтрация по периоду прибытия

    if (arrivalFrom) {
      addCondition('arrival_local::date >= ?::date', arrivalFrom);
    }

    if (arrivalTo) {
      addCondition('arrival_local::date <= ?::date', arrivalTo);
    }

    if (carrier) {
      addCondition('carrier = ?', carrier);
    }

    if (transfers === 'direct') {
      conditions.push('transshipments = 0');
    }

    if (transfers === 'with') {
      conditions.push('transshipments > 0');
    }

    if (maxDuration !== null) {
      addCondition('transit_days <= ?', maxDuration);
    }

    const where = conditions.join(' AND ');

    // Общее количество после фильтрации, до пагинации
    const countRows = await this.database.query<CountRow>(
      `SELECT COUNT(*) AS total
       FROM latest_sailings
       WHERE ${where}`,
      params,
    );

    const total = Number(countRows[0].total);

    // Сортировка только по разрешённым колонкам
    const sortColumn = sortColumns[sortBy];
    const direction = sortOrder.toUpperCase();

    const itemsParams = [...params, pageSize, offset];
    const limitParam = params.length + 1;
    const offsetParam = params.length + 2;

    const rows = await this.database.query<SailingRow>(
      `
      SELECT sailing
      FROM latest_sailings
      WHERE ${where}
      ORDER BY ${sortColumn} ${direction} NULLS LAST, id ASC
      LIMIT $${limitParam}
      OFFSET $${offsetParam}
      `,
      itemsParams,
    );

    return {
      items: rows.map((row) => row.sailing),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string) {
    // Проверка идентификатора
    if (!/^[1-9]\d*$/.test(id)) {
      this.validationError(
        'id',
        'Ожидается положительный числовой идентификатор',
      );
    }

    const rows = await this.database.query<{
      sailing: Record<string, unknown>;
    }>(
      `
    SELECT sailing
    FROM latest_sailings
    WHERE id = $1::bigint
    LIMIT 1
    `,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        error: {
          code: 'NOT_FOUND',
          message: 'Рейс не найден',
          details: null,
        },
      });
    }

    return rows[0].sailing;
  }
  async findHistory(
    id: string,
    query: Record<string, string | string[] | undefined>,
  ) {
    // Проверяем идентификатор рейса
    if (!/^[1-9]\d*$/.test(id) || BigInt(id) > 9223372036854775807n) {
      this.validationError(
        'id',
        'Ожидается корректный положительный идентификатор',
      );
    }

    // Проверяем параметры пагинации
    const page = this.getInteger(query, 'page', 1, 1);
    const pageSize = this.getInteger(query, 'pageSize', 20, 1);

    const offset = (page - 1) * pageSize;

    if (!Number.isSafeInteger(offset)) {
      this.validationError('page', 'Слишком большой номер страницы');
    }

    // Проверяем существование рейса
    const sailing = await this.database.query<{ id: string }>(
      `
    SELECT id::text
    FROM latest_sailings
    WHERE id = $1::bigint
    LIMIT 1
    `,
      [id],
    );

    if (sailing.length === 0) {
      throw new NotFoundException({
        error: {
          code: 'NOT_FOUND',
          message: 'Рейс не найден',
          details: null,
        },
      });
    }

    // Подсчитываем все записи истории
    const countRows = await this.database.query<{ total: string }>(
      `
    SELECT COUNT(*) AS total
    FROM sailing_history
    WHERE sailing_id = $1::bigint
    `,
      [id],
    );

    const total = Number(countRows[0].total);

    // Получаем страницу истории
    const rows = await this.database.query<{
      observedAt: Date;
      departure: unknown;
      arrival: unknown;
      cutoffs: unknown;
      previousDeparture: unknown;
      previousArrival: unknown;
      departureChanged: boolean;
      arrivalChanged: boolean;
    }>(
      `
    SELECT
      observed_at AS "observedAt",
      departure,
      arrival,
      cutoffs,
      prev_departure AS "previousDeparture",
      prev_arrival AS "previousArrival",
      departure_changed AS "departureChanged",
      arrival_changed AS "arrivalChanged"
    FROM sailing_history
    WHERE sailing_id = $1::bigint
    ORDER BY observed_at DESC, fetch_run_id DESC NULLS LAST
    LIMIT $2
    OFFSET $3
    `,
      [id, pageSize, offset],
    );

    return {
      sailingId: id,
      items: rows.map((row) => ({
        observedAt: row.observedAt.toISOString(),
        departure: row.departure,
        arrival: row.arrival,
        cutoffs: row.cutoffs ?? [],
        previousDeparture: row.previousDeparture,
        previousArrival: row.previousArrival,
        departureChanged: row.departureChanged,
        arrivalChanged: row.arrivalChanged,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
