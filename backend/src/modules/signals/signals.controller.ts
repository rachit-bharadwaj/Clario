import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SignalsService } from './signals.service.js';

@ApiTags('signals')
@ApiBearerAuth()
@Controller('runs/:runId/signals')
export class SignalsController {
  constructor(private readonly signalsService: SignalsService) {}

  @Get()
  @ApiOperation({ summary: 'List available signal definitions for a test run' })
  @ApiResponse({ status: 200, description: 'Available signals and metadata' })
  list(@Param('runId') runId: string) {
    return this.signalsService.listSignalsForRun(runId);
  }

  @Get(':key/window')
  @ApiOperation({ summary: 'Fetch bounded, downsampled signal time window' })
  @ApiQuery({ name: 'start', type: Number, required: true })
  @ApiQuery({ name: 'end', type: Number, required: true })
  @ApiQuery({ name: 'maxPoints', type: Number, required: false })
  @ApiResponse({ status: 200, description: 'Bounded signal window' })
  getWindow(
    @Param('runId') runId: string,
    @Param('key') key: string,
    @Query('start') start: string,
    @Query('end') end: string,
    @Query('maxPoints') maxPoints?: string,
  ) {
    return this.signalsService.getSignalWindow(
      runId,
      key,
      Number(start) || 0,
      Number(end) || 60,
      maxPoints ? Number(maxPoints) : 500,
    );
  }
}
