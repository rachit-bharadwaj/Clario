import {
  Controller,
  Get,
  Inject,
  Module,
  NotFoundException,
  Param,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  @Get('runs/:id/export')
  @ApiOperation({ summary: 'Export traceable JSON report for a test run' })
  @ApiResponse({ status: 200, description: 'Traceable run report' })
  @ApiResponse({ status: 404, description: 'Test run not found' })
  async exportRunReport(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const [run] = await this.db
      .select()
      .from(schema.testRuns)
      .where(eq(schema.testRuns.id, id))
      .limit(1);

    if (!run) {
      throw new NotFoundException(`Test run ${id} not found`);
    }

    const [metrics, artifacts, runAnnotations] = await Promise.all([
      this.db
        .select()
        .from(schema.metricObservations)
        .where(eq(schema.metricObservations.runId, id)),
      this.db
        .select()
        .from(schema.artifacts)
        .where(eq(schema.artifacts.runId, id)),
      this.db
        .select()
        .from(schema.annotations)
        .where(eq(schema.annotations.runId, id)),
    ]);

    await this.db.insert(schema.auditLogs).values({
      userId: user.id,
      action: 'report.export',
      resourceType: 'test_run',
      resourceId: id,
    });

    return {
      reportVersion: '1.0',
      generatedAt: new Date().toISOString(),
      generatedBy: user.email,
      scope: { runId: run.runId, internalId: run.id },
      run,
      metrics,
      artifacts,
      annotations: runAnnotations,
      caveats: [
        'Source-evaluated outcome preserved without modification.',
        run.timeAlignment === 'unavailable'
          ? 'Time alignment unavailable; video and signals are not synchronized.'
          : `Time alignment state: ${run.timeAlignment}`,
      ],
    };
  }
}

@Module({
  controllers: [ReportsController],
})
export class ReportsModule {}
