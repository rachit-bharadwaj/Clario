import { Controller, Get, Module, Param, Query } from '@nestjs/common';
import { InjectModel, MongooseModule } from '@nestjs/mongoose';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Model } from 'mongoose';
import {
  EventData,
  EventDataSchema,
  type EventDataDocument,
} from '../../database/mongo/schemas/event-data.schema.js';

@ApiTags('events')
@ApiBearerAuth()
@Controller('runs/:runId/events')
export class EventsController {
  constructor(
    @InjectModel(EventData.name)
    private readonly eventModel: Model<EventDataDocument>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve timeline events for a test run' })
  @ApiQuery({ name: 'type', required: false })
  @ApiResponse({ status: 200, description: 'List of run events' })
  async findByRun(
    @Param('runId') runId: string,
    @Query('type') type?: string,
  ) {
    const query: Record<string, unknown> = { runId };
    if (type) {
      query.type = type;
    }
    return this.eventModel
      .find(query)
      .sort({ normalizedTimestamp: 1, sourceTimestamp: 1 })
      .lean();
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EventData.name, schema: EventDataSchema },
    ]),
  ],
  controllers: [EventsController],
})
export class EventsModule {}
