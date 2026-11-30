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
  ChainStage,
  ChainStageSchema,
  type ChainStageDocument,
} from '../../database/mongo/schemas/chain-stage.schema.js';

@ApiTags('data-chain')
@ApiBearerAuth()
@Controller('data-chain')
export class DataChainController {
  constructor(
    @InjectModel(ChainStage.name)
    private readonly chainStageModel: Model<ChainStageDocument>,
  ) {}

  @Get('runs/:runId')
  @ApiOperation({ summary: 'Get data-chain stage results for a test run' })
  @ApiResponse({ status: 200, description: 'Chain stages for run' })
  getByRun(@Param('runId') runId: string) {
    return this.chainStageModel
      .find({ runId })
      .sort({ startedAt: 1 })
      .lean();
  }

  @Get('summary')
  @ApiOperation({ summary: 'Aggregate data-chain stage statuses' })
  @ApiQuery({ name: 'status', required: false })
  @ApiResponse({ status: 200, description: 'Chain stage summary' })
  async getSummary(@Query('status') status?: string) {
    const match = status ? { status } : {};
    return this.chainStageModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: { stageKey: '$stageKey', status: '$status' },
          count: { $sum: 1 },
          avgDurationMs: { $avg: '$durationMs' },
        },
      },
    ]);
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ChainStage.name, schema: ChainStageSchema },
    ]),
  ],
  controllers: [DataChainController],
})
export class DataChainModule {}
