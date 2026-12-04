import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

export interface Port {
  code: string;
  name: string;
  country: string | null;
}

const russianPortNames: Record<string, string> = {
  CNSHA: 'Шанхай',
  CNNGB: 'Нинбо',
  NLRTM: 'Роттердам',
  USLAX: 'Лос-Анджелес',
};

@Injectable()
export class PortsService {
  constructor(private readonly database: DatabaseService) {}

  async findAll(q: string, limit: number): Promise<{ items: Port[] }> {
    const search = q.trim().toLowerCase();

    // Получаем список портов из PostgreSQL
    const ports = await this.database.query<Port>(
      `
      SELECT code, name, country
      FROM ports
      ORDER BY name ASC, code ASC
      `,
    );

    // Ищем по коду, английскому и русскому названию
    const items = ports
      .filter((port) => {
        if (!search) return true;

        const russianName = russianPortNames[port.code] ?? '';

        return (
          port.code.toLowerCase().includes(search) ||
          port.name.toLowerCase().includes(search) ||
          russianName.toLowerCase().includes(search)
        );
      })
      .slice(0, limit);

    return { items };
  }
}