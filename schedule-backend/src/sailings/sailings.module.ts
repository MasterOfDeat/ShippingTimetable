import { Module } from '@nestjs/common';
import { SailingsController } from './sailings.controller';
import { SailingsService } from './sailings.service';

@Module({
  controllers: [SailingsController],
  providers: [SailingsService]
})
export class SailingsModule {}
