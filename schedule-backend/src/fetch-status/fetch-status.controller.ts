import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { FetchStatusService } from './fetch-status.service';

@Controller('api/fetch-status')
export class FetchStatusController {
  constructor(
    private readonly fetchStatusService: FetchStatusService,
  ) {}

  private validateCode(
    value: unknown,
    field: string,
    pattern: RegExp,
  ): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (
      typeof value !== 'string' ||
      !pattern.test(value.toUpperCase())
    ) {
      throw new BadRequestException({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Некорректные параметры запроса',
          details: {
            field,
            reason: 'Некорректный формат параметра',
          },
        },
      });
    }

    return value.toUpperCase();
  }

  @Get()
  findAll(
    @Query('origin') origin?: string,
    @Query('destination') destination?: string,
    @Query('carrier') carrier?: string,
  ) {
    const originCode = this.validateCode(
      origin,
      'origin',
      /^[A-Z]{2}[A-Z0-9]{3}$/,
    );

    const destinationCode = this.validateCode(
      destination,
      'destination',
      /^[A-Z]{2}[A-Z0-9]{3}$/,
    );

    const carrierCode = this.validateCode(
      carrier,
      'carrier',
      /^[A-Z0-9_-]+$/,
    );

    return this.fetchStatusService.findAll(
      originCode,
      destinationCode,
      carrierCode,
    );
  }
}