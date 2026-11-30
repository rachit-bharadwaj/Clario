import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import type { CreateFeatureDto } from './dto/feature.dto.js';

@Injectable()
export class FeaturesService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  async create(dto: CreateFeatureDto) {
    const [feature] = await this.db
      .insert(schema.adasFeatures)
      .values({
        code: dto.code.toUpperCase(),
        displayName: dto.displayName,
        description: dto.description,
        featureFamily: dto.featureFamily,
      })
      .returning();
    return feature;
  }

  async findAll() {
    return this.db.select().from(schema.adasFeatures);
  }

  async getSummary(code: string) {
    const [feature] = await this.db
      .select()
      .from(schema.adasFeatures)
      .where(eq(schema.adasFeatures.code, code.toUpperCase()))
      .limit(1);

    if (!feature) {
      throw new NotFoundException(`ADAS Feature ${code} not found`);
    }

    const outcomeCounts = await this.db
      .select({
        outcome: schema.testRuns.sourceOutcome,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.testRuns)
      .where(eq(schema.testRuns.featureId, feature.id))
      .groupBy(schema.testRuns.sourceOutcome);

    const totalRuns = outcomeCounts.reduce((sum, r) => sum + r.count, 0);
    const passedCount =
      outcomeCounts.find((r) => r.outcome === 'passed')?.count ?? 0;

    return {
      feature,
      totalRuns,
      outcomeBreakdown: outcomeCounts,
      passRate: {
        numerator: passedCount,
        denominator: totalRuns,
        value:
          totalRuns > 0
            ? Number(((passedCount / totalRuns) * 100).toFixed(2))
            : null,
      },
    };
  }
}
