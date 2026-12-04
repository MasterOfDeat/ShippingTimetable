import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { Port, PortsService } from './ports.service';

@Controller('api/ports')
export class PortsController {
  constructor(private readonly portsService: PortsService) {}

  @Get()
  findAll(
    @Query('q') q?: string,
    @Query('limit') limit?: string,
  ) {
    if (q !== undefined && typeof q !== 'string') {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Некорректные параметры запроса',
          details: { field: 'q', reason: 'Ожидается строка' },
        },
      });
    }

    const parsedLimit = limit === undefined ? 20 : Number(limit);

    if (
      limit !== undefined &&
      (typeof limit !== 'string' ||
        !/^\d+$/.test(limit))
    ) {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Некорректные параметры запроса',
          details: {
            field: 'limit',
            reason: 'Ожидается положительное целое число',
          },
        },
      });
    }

    if (!Number.isSafeInteger(parsedLimit) || parsedLimit < 1) {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Некорректные параметры запроса',
          details: {
            field: 'limit',
            reason: 'Ожидается положительное целое число',
          },
        },
      });
    }

    return this.portsService.findAll(q ?? '', parsedLimit);
  }
}