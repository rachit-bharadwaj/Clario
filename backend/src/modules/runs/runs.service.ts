import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import type { CreateRunDto, RunFilterDto } from './dto/run.dto.js';

@Injectable()
export class RunsService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  async create(dto: CreateRunDto) {
    const [run] = await this.db
      .insert(schema.testRuns)
      .values({
        runId: dto.runId,
        campaignId: dto.campaignId,
        featureId: dto.featureId,
        environment: dto.environment,
        softwareBuild: dto.softwareBuild,
        vehiclePlatform: dto.vehiclePlatform,
        sourceOutcome: dto.sourceOutcome ?? 'unknown',
        rawOutcome: dto.rawOutcome,
        sourceSystem: dto.sourceSystem,
        startedAt: dto.startedAt ? new Date(dto.startedAt) : null,
        endedAt: dto.endedAt ? new Date(dto.endedAt) : null,
      })
      .returning();
    return run;
  }

  async findAll(filter: RunFilterDto) {
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (filter.search) {
      conditions.push(
        or(
          ilike(schema.testRuns.runId, `%${filter.search}%`),
          ilike(schema.testRuns.softwareBuild, `%${filter.search}%`),
        ),
      );
    }
    if (filter.campaignId) {
      conditions.push(eq(schema.testRuns.campaignId, filter.campaignId));
    }
    if (filter.featureId) {
      conditions.push(eq(schema.testRuns.featureId, filter.featureId));
    }
    if (filter.environment) {
      conditions.push(eq(schema.testRuns.environment, filter.environment));
    }
    if (filter.softwareBuild) {
      conditions.push(eq(schema.testRuns.softwareBuild, filter.softwareBuild));
    }
    if (filter.sourceOutcome) {
      conditions.push(eq(schema.testRuns.sourceOutcome, filter.sourceOutcome));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(schema.testRuns)
        .where(whereClause)
        .orderBy(desc(schema.testRuns.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.testRuns)
        .where(whereClause),
    ]);

    return {
      data: rows,
      meta: {
        page,
        limit,
        total: countResult[0]?.count ?? 0,
      },
    };
  }

  async findOne(id: string) {
    const [run] = await this.db
      .select()
      .from(schema.testRuns)
      .where(eq(schema.testRuns.id, id))
      .limit(1);

    if (!run) {
      throw new NotFoundException(`Test run ${id} not found`);
    }

    const [runArtifacts, runMetrics] = await Promise.all([
      this.db
        .select()
        .from(schema.artifacts)
        .where(eq(schema.artifacts.runId, id)),
      this.db
        .select()
        .from(schema.metricObservations)
        .where(eq(schema.metricObservations.runId, id)),
    ]);

    return {
      ...run,
      artifacts: runArtifacts,
      metrics: runMetrics,
    };
  }
}
