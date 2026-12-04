import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

export interface FetchStatusItem {
  carrier: string;
  origin: string;
  destination: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastStatus: string;
  lastMessage: string | null;
}

interface FetchStatusRow {
  carrier: string;
  origin: string;
  destination: string;
  lastAttemptAt: Date | null;
  lastSuccessAt: Date | null;
  lastStatus: string;
  lastMessage: string | null;
}

@Injectable()
export class FetchStatusService {
  constructor(private readonly database: DatabaseService) {}

  async findAll(
    origin?: string,
    destination?: string,
    carrier?: string,
  ): Promise<{ items: FetchStatusItem[] }> {
    const rows = await this.database.query<FetchStatusRow>(
      `
      SELECT
        carrier,
        origin,
        destination,
        last_attempt_at AS "lastAttemptAt",
        last_success_at AS "lastSuccessAt",
        last_status AS "lastStatus",
        last_message AS "lastMessage"
      FROM fetch_status
      WHERE ($1::text IS NULL OR origin = $1)
        AND ($2::text IS NULL OR destination = $2)
        AND ($3::text IS NULL OR carrier = $3)
      ORDER BY origin, destination, carrier
      `,
      [origin ?? null, destination ?? null, carrier ?? null],
    );

    return {
      items: rows.map((row) => ({
        carrier: row.carrier,
        origin: row.origin,
        destination: row.destination,
        lastAttemptAt: row.lastAttemptAt?.toISOString() ?? null,
        lastSuccessAt: row.lastSuccessAt?.toISOString() ?? null,
        lastStatus: row.lastStatus,
        lastMessage: row.lastMessage,
      })),
    };
  }
}