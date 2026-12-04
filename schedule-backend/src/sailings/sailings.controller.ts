import { Controller, Get, Param, Query } from '@nestjs/common';
import { SailingsService } from './sailings.service';

@Controller('api/sailings')
export class SailingsController {
  constructor(private readonly sailingsService: SailingsService) {}

  @Get()
  findAll(
    @Query() query: Record<string, string | string[] | undefined>,
  ) {
    return this.sailingsService.findAll(query);
  }

  @Get(':id/history')
  findHistory(
    @Param('id') id: string,
    @Query() query: Record<string, string | string[] | undefined>,
  ) {
    return this.sailingsService.findHistory(id, query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sailingsService.findOne(id);
  }
}