import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  bigint,
  boolean,
  jsonb,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { campaigns } from './campaigns.schema.js';
import { adasFeatures, scenarios, testCases } from './features.schema.js';

export const testOutcomeEnum = pgEnum('test_outcome', [
  'passed',
  'failed',
  'blocked',
  'inconclusive',
  'not_evaluated',
  'unknown',
  'source_specific',
]);

export const timeAlignmentEnum = pgEnum('time_alignment_state', [
  'verified',
  'offset_applied',
  'uncertain',
  'unavailable',
]);

export const artifactQualityEnum = pgEnum('artifact_quality_state', [
  'valid',
  'missing',
  'corrupt',
  'unsupported',
  'checksum_mismatch',
  'unknown',
]);

export const testRuns = pgTable('test_runs', {
  id: uuid('id').defaultRandom().primaryKey(),
  runId: varchar('run_id', { length: 255 }).notNull().unique(),
  campaignId: uuid('campaign_id')
    .references(() => campaigns.id, { onDelete: 'cascade' })
    .notNull(),
  featureId: uuid('feature_id')
    .references(() => adasFeatures.id, { onDelete: 'restrict' })
    .notNull(),
  scenarioId: uuid('scenario_id').references(() => scenarios.id, {
    onDelete: 'set null',
  }),
  testCaseId: uuid('test_case_id').references(() => testCases.id, {
    onDelete: 'set null',
  }),
  importJobId: uuid('import_job_id'),
  environment: varchar('environment', { length: 64 }).notNull(),
  softwareBuild: varchar('software_build', { length: 120 }),
  vehiclePlatform: varchar('vehicle_platform', { length: 120 }),
  sourceOutcome: testOutcomeEnum('source_outcome').default('unknown').notNull(),
  rawOutcome: varchar('raw_outcome', { length: 255 }),
  sourceSystem: varchar('source_system', { length: 120 }),
  timeAlignment: timeAlignmentEnum('time_alignment')
    .default('unavailable')
    .notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  metadata: jsonb('metadata').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const measurements = pgTable('measurements', {
  id: uuid('id').defaultRandom().primaryKey(),
  measurementId: varchar('measurement_id', { length: 255 }).notNull().unique(),
  runId: uuid('run_id')
    .references(() => testRuns.id, { onDelete: 'cascade' })
    .notNull(),
  sourceFormat: varchar('source_format', { length: 64 }).notNull(),
  timebase: varchar('timebase', { length: 64 }).notNull(),
  timestampUnit: varchar('timestamp_unit', { length: 32 }).notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  sampleRateMeta: jsonb('sample_rate_meta').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const artifacts = pgTable('artifacts', {
  id: uuid('id').defaultRandom().primaryKey(),
  runId: uuid('run_id')
    .references(() => testRuns.id, { onDelete: 'cascade' })
    .notNull(),
  measurementId: uuid('measurement_id').references(() => measurements.id, {
    onDelete: 'set null',
  }),
  type: varchar('type', { length: 64 }).notNull(),
  filename: varchar('filename', { length: 255 }).notNull(),
  checksum: varchar('checksum', { length: 128 }).notNull(),
  checksumAlgorithm: varchar('checksum_algorithm', { length: 32 })
    .default('sha256')
    .notNull(),
  sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
  mediaType: varchar('media_type', { length: 128 }).notNull(),
  storageBucket: varchar('storage_bucket', { length: 128 }).notNull(),
  storageKey: text('storage_key').notNull(),
  source: varchar('source', { length: 120 }),
  qualityState: artifactQualityEnum('quality_state')
    .default('valid')
    .notNull(),
  immutable: boolean('immutable').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});
