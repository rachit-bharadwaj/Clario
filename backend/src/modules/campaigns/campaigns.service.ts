import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import type {
  CampaignFilterDto,
  CreateCampaignDto,
} from './dto/campaign.dto.js';

@Injectable()
export class CampaignsService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  async create(dto: CreateCampaignDto, userId: string) {
    // Ensure a default workspace exists
    let [workspace] = await this.db
      .select()
      .from(schema.workspaces)
      .limit(1);

    if (!workspace) {
      [workspace] = await this.db
        .insert(schema.workspaces)
        .values({
          name: 'Default Workspace',
          slug: 'default',
          ownerId: userId,
        })
        .returning();
    }

    const [campaign] = await this.db
      .insert(schema.campaigns)
      .values({
        externalId: dto.externalId,
        workspaceId: workspace.id,
        name: dto.name,
        description: dto.description,
        objective: dto.objective,
        platform: dto.platform,
        sourceSystem: dto.sourceSystem,
        timeWindowStart: dto.timeWindowStart
          ? new Date(dto.timeWindowStart)
          : null,
        timeWindowEnd: dto.timeWindowEnd ? new Date(dto.timeWindowEnd) : null,
      })
      .returning();

    return campaign;
  }

  async findAll(filter: CampaignFilterDto) {
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (filter.search) {
      conditions.push(
        or(
          ilike(schema.campaigns.name, `%${filter.search}%`),
          ilike(schema.campaigns.externalId, `%${filter.search}%`),
        ),
      );
    }
    if (filter.platform) {
      conditions.push(eq(schema.campaigns.platform, filter.platform));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(schema.campaigns)
        .where(whereClause)
        .orderBy(desc(schema.campaigns.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.campaigns)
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
    const [campaign] = await this.db
      .select()
      .from(schema.campaigns)
      .where(eq(schema.campaigns.id, id))
      .limit(1);

    if (!campaign) {
      throw new NotFoundException(`Campaign ${id} not found`);
    }
    return campaign;
  }

  async getSummary(id: string) {
    const campaign = await this.findOne(id);

    const outcomeCounts = await this.db
      .select({
        outcome: schema.testRuns.sourceOutcome,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.testRuns)
      .where(eq(schema.testRuns.campaignId, id))
      .groupBy(schema.testRuns.sourceOutcome);

    const totalRuns = outcomeCounts.reduce((sum, r) => sum + r.count, 0);
    const passedCount =
      outcomeCounts.find((r) => r.outcome === 'passed')?.count ?? 0;

    return {
      campaign,
      totalRuns,
      outcomeBreakdown: outcomeCounts,
      passRate: {
        numerator: passedCount,
        denominator: totalRuns,
        value: totalRuns > 0 ? Number(((passedCount / totalRuns) * 100).toFixed(2)) : null,
        note: totalRuns === 0 ? 'N/A (no runs)' : 'Source-evaluated outcomes',
      },
    };
  }
}
