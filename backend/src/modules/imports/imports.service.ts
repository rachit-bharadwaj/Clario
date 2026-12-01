import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { createHash } from 'crypto';
import * as XLSX from 'xlsx';
import { desc, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { Model } from 'mongoose';
import { PgBoss } from 'pg-boss';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import {
  PackageManifest,
  type PackageManifestDocument,
} from '../../database/mongo/schemas/package-manifest.schema.js';
import {
  IngestionLog,
  type IngestionLogDocument,
} from '../../database/mongo/schemas/ingestion-log.schema.js';
import { StorageService } from '../../storage/storage.service.js';
import { packageManifestSchema } from './schemas/manifest.schema.js';

const IMPORT_PROCESS_QUEUE = 'import.process';

@Injectable()
export class ImportsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ImportsService.name);
  private boss: PgBoss | null = null;

  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
    @InjectModel(PackageManifest.name)
    private readonly manifestModel: Model<PackageManifestDocument>,
    @InjectModel(IngestionLog.name)
    private readonly logModel: Model<IngestionLogDocument>,
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    try {
      const connectionString = this.configService.get<string>(
        'database.postgresUrl',
      )!;
      this.boss = new PgBoss(connectionString);
      this.boss.on('error', (err) =>
        this.logger.error(`pg-boss error: ${err.message}`),
      );
      await this.boss.start();
      await this.boss.createQueue(IMPORT_PROCESS_QUEUE);
      await this.boss.work<{ importJobId: string }>(
        IMPORT_PROCESS_QUEUE,
        async (jobs) => {
          for (const job of jobs) {
            await this.processImportJob(job.data.importJobId);
          }
        },
      );
      this.logger.log('pg-boss import worker started');
    } catch (err) {
      this.logger.warn(
        `pg-boss failed to start (DB may be offline): ${(err as Error).message}`,
      );
    }
  }

  async onModuleDestroy() {
    if (this.boss) {
      await this.boss.stop();
    }
  }

  async createImportFromManifest(
    manifestBuffer: Buffer,
    userId: string,
    workspaceId?: string,
    filename = 'manifest.json',
  ) {
    const packageChecksum = createHash('sha256')
      .update(manifestBuffer)
      .digest('hex');

    // Idempotency check
    const [existing] = await this.db
      .select()
      .from(schema.importJobs)
      .where(eq(schema.importJobs.packageChecksum, packageChecksum))
      .limit(1);

    if (existing) {
      throw new ConflictException({
        code: 'IMPORT_CONFLICT',
        message: `Package with checksum ${packageChecksum.slice(0, 12)}... has already been imported (job ${existing.id})`,
        details: { existingJobId: existing.id, state: existing.state },
      });
    }

    let rawJson: unknown;
    const lowerName = filename.toLowerCase();
    if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
      const workbook = XLSX.read(manifestBuffer, { type: 'buffer' });
      const firstSheet = workbook.SheetNames[0];
      const rows = firstSheet
        ? XLSX.utils.sheet_to_json<Record<string, unknown>>(
            workbook.Sheets[firstSheet],
          )
        : [];
      if (rows.length === 0) {
        throw new BadRequestException({
          code: 'INVALID_MANIFEST',
          message: 'Excel file must contain at least one run row',
        });
      }
      rawJson = {
        schemaVersion: '1.0',
        packageId: `xlsx-import-${packageChecksum.slice(0, 8)}`,
        createdAt: new Date().toISOString(),
        source: { system: 'xlsx-upload', isSynthetic: false },
        campaign: 'xlsx-campaign',
        runs: rows.map((row, idx) => ({
          runId: String(row.runId || `XLSX-RUN-${idx + 1}`),
          metadata: `xlsx-row-${idx + 1}`,
        })),
        checksums: [],
      };
    } else if (lowerName.endsWith('.csv')) {
      const lines = manifestBuffer
        .toString('utf-8')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        throw new BadRequestException({
          code: 'INVALID_MANIFEST',
          message: 'CSV file must contain a header row and at least one run row',
        });
      }
      const headers = lines[0].split(',').map((h) => h.trim());
      const runs = lines.slice(1).map((line, idx) => {
        const cols = line.split(',').map((c) => c.trim());
        const row: Record<string, string> = {};
        headers.forEach((h, i) => {
          row[h] = cols[i] ?? '';
        });
        return {
          runId: row.runId || `CSV-RUN-${idx + 1}`,
          metadata: `csv-row-${idx + 1}`,
        };
      });
      rawJson = {
        schemaVersion: '1.0',
        packageId: `csv-import-${packageChecksum.slice(0, 8)}`,
        createdAt: new Date().toISOString(),
        source: { system: 'csv-upload', isSynthetic: false },
        campaign: 'csv-campaign',
        runs,
        checksums: [],
      };
    } else {
      try {
        rawJson = JSON.parse(manifestBuffer.toString('utf-8'));
      } catch {
        throw new BadRequestException({
          code: 'INVALID_MANIFEST',
          message: 'Manifest file is not valid JSON or CSV',
        });
      }
    }

    const parsed = packageManifestSchema.safeParse(rawJson);
    if (!parsed.success) {
      throw new BadRequestException({
        code: 'UNSUPPORTED_SCHEMA',
        message: 'Manifest failed schema validation',
        details: parsed.error.flatten(),
      });
    }

    const manifest = parsed.data;
    const bucket = this.configService.get<string>('storage.buckets.artifacts')!;
    const storageKey = `imports/${manifest.packageId}/${packageChecksum}/manifest.json`;

    await this.storageService.uploadObject(
      bucket,
      storageKey,
      manifestBuffer,
      'application/json',
    );

    const [job] = await this.db
      .insert(schema.importJobs)
      .values({
        packageId: manifest.packageId,
        packageChecksum,
        schemaVersion: manifest.schemaVersion,
        workspaceId: workspaceId || null,
        uploadedBy: userId,
        state: 'uploaded',
        storageKey,
      })
      .returning();

    await this.manifestModel.create({
      importJobId: job.id,
      packageId: manifest.packageId,
      schemaVersion: manifest.schemaVersion,
      rawManifest: rawJson as Record<string, unknown>,
    });

    await this.logModel.create({
      importJobId: job.id,
      level: 'info',
      code: 'IMPORT_CREATED',
      message: `Import job created for package ${manifest.packageId}`,
    });

    await this.db.insert(schema.auditLogs).values({
      userId,
      action: 'import.create',
      resourceType: 'import_job',
      resourceId: job.id,
      details: { packageId: manifest.packageId, checksum: packageChecksum },
    });

    if (this.boss) {
      await this.boss.send(IMPORT_PROCESS_QUEUE, { importJobId: job.id });
    }

    return job;
  }

  async listImportJobs(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const rows = await this.db
      .select()
      .from(schema.importJobs)
      .orderBy(desc(schema.importJobs.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      data: rows,
      meta: { page, limit },
    };
  }

  async getImportJob(id: string) {
    const [job] = await this.db
      .select()
      .from(schema.importJobs)
      .where(eq(schema.importJobs.id, id))
      .limit(1);

    if (!job) {
      throw new NotFoundException(`Import job ${id} not found`);
    }

    const logs = await this.logModel
      .find({ importJobId: id })
      .sort({ createdAt: 1 })
      .lean();

    return { ...job, logs };
  }

  async retryImportJob(id: string) {
    const [job] = await this.db
      .select()
      .from(schema.importJobs)
      .where(eq(schema.importJobs.id, id))
      .limit(1);

    if (!job) {
      throw new NotFoundException(`Import job ${id} not found`);
    }

    const [updated] = await this.db
      .update(schema.importJobs)
      .set({
        state: 'uploaded',
        retryCount: job.retryCount + 1,
        updatedAt: new Date(),
      })
      .where(eq(schema.importJobs.id, id))
      .returning();

    if (this.boss) {
      await this.boss.send(IMPORT_PROCESS_QUEUE, { importJobId: id });
    }

    return updated;
  }

  private async processImportJob(importJobId: string) {
    this.logger.log(`Processing import job ${importJobId}`);
    await this.db
      .update(schema.importJobs)
      .set({ state: 'processing', startedAt: new Date(), updatedAt: new Date() })
      .where(eq(schema.importJobs.id, importJobId));

    try {
      const manifestDoc = await this.manifestModel
        .findOne({ importJobId })
        .lean();

      if (!manifestDoc) {
        throw new Error('Manifest document not found in MongoDB');
      }

      const raw = manifestDoc.rawManifest as {
        packageId?: string;
        source?: { system?: string };
        runs?: Array<{
          runId: string;
          featureCode?: string;
          environment?: string;
          softwareBuild?: string;
          sourceOutcome?: string;
        }>;
      };
      const runs = Array.isArray(raw.runs) ? raw.runs : [];

      // 1. Ensure workspace exists
      let [workspace] = await this.db
        .select()
        .from(schema.workspaces)
        .limit(1);
      if (!workspace) {
        [workspace] = await this.db
          .insert(schema.workspaces)
          .values({ name: 'Default Workspace', slug: 'default' })
          .returning();
      }

      // 2. Upsert campaign
      const campaignExtId = raw.packageId || manifestDoc.packageId;
      const [campaign] = await this.db
        .insert(schema.campaigns)
        .values({
          externalId: campaignExtId,
          workspaceId: workspace.id,
          name: campaignExtId,
          sourceSystem: raw.source?.system ?? 'import',
        })
        .onConflictDoUpdate({
          target: schema.campaigns.externalId,
          set: { updatedAt: new Date() },
        })
        .returning();

      // 3. Upsert runs
      for (const r of runs) {
        const featureCode = (r.featureCode || 'BSM').toUpperCase();
        const [feature] = await this.db
          .insert(schema.adasFeatures)
          .values({ code: featureCode, displayName: featureCode })
          .onConflictDoUpdate({
            target: schema.adasFeatures.code,
            set: { code: featureCode },
          })
          .returning();

        const validOutcomes = [
          'passed',
          'failed',
          'blocked',
          'inconclusive',
          'not_evaluated',
          'unknown',
          'source_specific',
        ] as const;
        const outcome = validOutcomes.includes(
          r.sourceOutcome as (typeof validOutcomes)[number],
        )
          ? (r.sourceOutcome as (typeof validOutcomes)[number])
          : 'unknown';

        await this.db
          .insert(schema.testRuns)
          .values({
            runId: r.runId,
            campaignId: campaign.id,
            featureId: feature.id,
            importJobId,
            environment: r.environment || 'HIL',
            softwareBuild: r.softwareBuild || null,
            sourceOutcome: outcome,
            sourceSystem: raw.source?.system ?? 'import',
          })
          .onConflictDoUpdate({
            target: schema.testRuns.runId,
            set: { sourceOutcome: outcome, updatedAt: new Date() },
          });
      }

      const runCount = runs.length;

      await this.db
        .update(schema.importJobs)
        .set({
          state: 'ready',
          acceptedRunsCount: runCount,
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(schema.importJobs.id, importJobId));

      await this.logModel.create({
        importJobId,
        level: 'info',
        code: 'IMPORT_READY',
        message: `Processed ${runCount} run(s) from manifest`,
      });
    } catch (err) {
      await this.db
        .update(schema.importJobs)
        .set({
          state: 'failed',
          errors: [{ message: (err as Error).message }],
          updatedAt: new Date(),
        })
        .where(eq(schema.importJobs.id, importJobId));

      await this.logModel.create({
        importJobId,
        level: 'error',
        code: 'IMPORT_FAILED',
        message: (err as Error).message,
      });
    }
  }
}
