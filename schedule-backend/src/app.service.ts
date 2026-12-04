import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database/database.service';

interface SailingCount {
  count: string;
}

@Injectable()
export class AppService {
  constructor(private readonly database: DatabaseService) {}

  async getSailingsCount() {
    const rows = await this.database.query<SailingCount>(
      'SELECT COUNT(*) AS count FROM latest_sailings',
    );

    return {
      database: 'connected',
      sailingsCount: Number(rows[0].count),
    };
  }
}