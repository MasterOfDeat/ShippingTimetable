import { Module } from '@nestjs/common';
import { FetchStatusController } from './fetch-status.controller';
import { FetchStatusService } from './fetch-status.service';

@Module({
  controllers: [FetchStatusController],
  providers: [FetchStatusService],
})
export class FetchStatusModule {}