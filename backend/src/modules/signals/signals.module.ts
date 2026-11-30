import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  SignalSegment,
  SignalSegmentSchema,
} from '../../database/mongo/schemas/signal-segment.schema.js';
import { SignalsController } from './signals.controller.js';
import { SignalsService } from './signals.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SignalSegment.name, schema: SignalSegmentSchema },
    ]),
  ],
  controllers: [SignalsController],
  providers: [SignalsService],
  exports: [SignalsService],
})
export class SignalsModule {}
