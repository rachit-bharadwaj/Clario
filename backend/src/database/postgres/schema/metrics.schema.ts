import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  doublePrecision,
  integer,
  jsonb,
} from 'drizzle-orm/pg-core';
import { testRuns } from './runs.schema.js';
import { users } from './users.schema.js';

export const metricDefinitions = pgTable('metric_definitions', {
  id: uuid('id').defaultRandom().primaryKey(),
  key: varchar('key', { length: 128 }).notNull().unique(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  unit: varchar('unit', { length: 64 }),
  description: text('description'),
  source: varchar('source', { length: 120 }),
  version: varchar('version', { length: 64 }).default('1.0').notNull(),
  aggregationMethod: varchar('aggregation_method', { length: 64 }),
  scope: varchar('scope', { length: 120 }),
  validityConstraints: jsonb('validity_constraints').$type<
    Record<string, unknown>
  >(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const metricObservations = pgTable('metric_observations', {
  id: uuid('id').defaultRandom().primaryKey(),
  runId: uuid('run_id')
    .references(() => testRuns.id, { onDelete: 'cascade' })
    .notNull(),
  metricDefinitionId: uuid('metric_definition_id').references(
    () => metricDefinitions.id,
    { onDelete: 'set null' },
  ),
  metricKey: varchar('metric_key', { length: 128 }).notNull(),
  value: doublePrecision('value'),
  rawValue: varchar('raw_value', { length: 255 }),
  unit: varchar('unit', { length: 64 }),
  status: varchar('status', { length: 64 }),
  scope: varchar('scope', { length: 120 }),
  definitionVersion: varchar('definition_version', { length: 64 }),
  source: varchar('source', { length: 120 }),
  numerator: integer('numerator'),
  denominator: integer('denominator'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const annotations = pgTable('annotations', {
  id: uuid('id').defaultRandom().primaryKey(),
  runId: uuid('run_id')
    .references(() => testRuns.id, { onDelete: 'cascade' })
    .notNull(),
  authorId: uuid('author_id')
    .references(() => users.id, { onDelete: 'set null' })
    .notNull(),
  text: text('text').notNull(),
  timeRangeStart: doublePrecision('time_range_start'),
  timeRangeEnd: doublePrecision('time_range_end'),
  evidenceRefs: jsonb('evidence_refs').$type<string[]>().default([]),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const savedFilters = pgTable('saved_filters', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 120 }).notNull(),
  scope: varchar('scope', { length: 64 }).notNull(),
  filters: jsonb('filters').$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});
