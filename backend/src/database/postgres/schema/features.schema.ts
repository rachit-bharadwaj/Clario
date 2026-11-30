import { pgTable, uuid, varchar, text, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const adasFeatures = pgTable('adas_features', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 64 }).notNull().unique(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  description: text('description'),
  featureFamily: varchar('feature_family', { length: 120 }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const scenarios = pgTable('scenarios', {
  id: uuid('id').defaultRandom().primaryKey(),
  externalId: varchar('external_id', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  tags: jsonb('tags').$type<string[]>().default([]),
  oddDimensions: jsonb('odd_dimensions').$type<Record<string, unknown>>(),
  sourceReference: varchar('source_reference', { length: 255 }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const testCases = pgTable('test_cases', {
  id: uuid('id').defaultRandom().primaryKey(),
  externalId: varchar('external_id', { length: 255 }).notNull().unique(),
  version: varchar('version', { length: 64 }).default('1.0').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  expectedCriteriaRef: text('expected_criteria_ref'),
  owningTeam: varchar('owning_team', { length: 120 }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});
