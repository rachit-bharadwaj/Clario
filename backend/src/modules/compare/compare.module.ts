import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { and, eq, isNotNull, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';

@ApiTags('compare')
@ApiBearerAuth()
@Controller('compare')
export class CompareController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  @Get('builds')
  @ApiOperation({ summary: 'List distinct software builds available for comparison' })
  @ApiResponse({ status: 200, description: 'List of distinct software builds' })
  async listBuilds() {
    const rows = await this.db
      .selectDistinct({ softwareBuild: schema.testRuns.softwareBuild })
      .from(schema.testRuns)
      .where(isNotNull(schema.testRuns.softwareBuild));

    return rows
      .map((r) => r.softwareBuild)
      .filter((b): b is string => Boolean(b))
      .sort();
  }

  @Get()
  @ApiOperation({
    summary:
      'Compare two software builds with population and environment compatibility checks',
  })
  @ApiQuery({ name: 'baselineBuild', required: true })
  @ApiQuery({ name: 'targetBuild', required: true })
  @ApiQuery({ name: 'environment', required: false })
  @ApiResponse({ status: 200, description: 'Comparison result with warnings' })
  async compareBuilds(
    @Query('baselineBuild') baselineBuild: string,
    @Query('targetBuild') targetBuild: string,
    @Query('environment') environment?: string,
  ) {
    const getGroup = async (build: string) => {
      const conds = [eq(schema.testRuns.softwareBuild, build)];
      if (environment) {
        conds.push(eq(schema.testRuns.environment, environment));
      }

      const [rows, envRows, platformRows] = await Promise.all([
        this.db
          .select({
            outcome: schema.testRuns.sourceOutcome,
            count: sql<number>`count(*)::int`,
          })
          .from(schema.testRuns)
          .where(and(...conds))
          .groupBy(schema.testRuns.sourceOutcome),
        this.db
          .selectDistinct({ environment: schema.testRuns.environment })
          .from(schema.testRuns)
          .where(and(...conds)),
        this.db
          .selectDistinct({ vehiclePlatform: schema.testRuns.vehiclePlatform })
          .from(schema.testRuns)
          .where(and(...conds)),
      ]);

      const total = rows.reduce((s, r) => s + r.count, 0);
      const passed = rows.find((r) => r.outcome === 'passed')?.count ?? 0;
      const failed = rows.find((r) => r.outcome === 'failed')?.count ?? 0;
      const passRate =
        total > 0 ? Number(((passed / total) * 100).toFixed(1)) : null;

      return {
        build,
        total,
        passed,
        failed,
        passRate,
        environments: envRows.map((e) => e.environment),
        platforms: platformRows
          .map((p) => p.vehiclePlatform)
          .filter((p): p is string => Boolean(p)),
        breakdown: rows,
      };
    };

    const [baseline, target] = await Promise.all([
      getGroup(baselineBuild),
      getGroup(targetBuild),
    ]);

    const warnings: string[] = [];
    if (!environment) {
      warnings.push(
        'No environment filter specified; HIL, SIL, and real_world runs may be mixed.',
      );
    }
    if (baseline.total === 0 || target.total === 0) {
      warnings.push(
        'One or both builds have 0 matching runs; comparison is incomplete.',
      );
    }

    const passRateDelta =
      baseline.passRate !== null && target.passRate !== null
        ? Number((target.passRate - baseline.passRate).toFixed(1))
        : null;

    return {
      scope: { environment: environment ?? 'all' },
      comparable: warnings.length === 0,
      warnings,
      passRateDelta,
      baseline,
      target,
    };
  }
}

@Module({
  controllers: [CompareController],
})
export class CompareModule {}
