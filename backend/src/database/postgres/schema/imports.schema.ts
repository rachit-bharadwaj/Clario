import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  integer,
  jsonb,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema.js';
import { workspaces } from './campaigns.schema.js';

export const ingestionStateEnum = pgEnum('ingestion_state', [
  'uploaded',
  'validating',
  'processing',
  'ready',
  'partial',
  'rejected',
  'failed',
]);

export const importJobs = pgTable('import_jobs', {
  id: uuid('id').defaultRandom().primaryKey(),
  packageId: varchar('package_id', { length: 255 }).notNull(),
  packageChecksum: varchar('package_checksum', { length: 128 }).notNull(),
  schemaVersion: varchar('schema_version', { length: 32 }).notNull(),
  workspaceId: uuid('workspace_id').references(() => workspaces.id, {
    onDelete: 'set null',
  }),
  uploadedBy: uuid('uploaded_by').references(() => users.id, {
    onDelete: 'set null',
  }),
  state: ingestionStateEnum('state').default('uploaded').notNull(),
  acceptedRunsCount: integer('accepted_runs_count').default(0).notNull(),
  rejectedFilesCount: integer('rejected_files_count').default(0).notNull(),
  warningsCount: integer('warnings_count').default(0).notNull(),
  errors: jsonb('errors').$type<Record<string, unknown>[]>().default([]),
  warnings: jsonb('warnings').$type<Record<string, unknown>[]>().default([]),
  storageKey: text('storage_key'),
  retryCount: integer('retry_count').default(0).notNull(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  action: varchar('action', { length: 120 }).notNull(),
  resourceType: varchar('resource_type', { length: 64 }).notNull(),
  resourceId: varchar('resource_id', { length: 255 }),
  details: jsonb('details').$type<Record<string, unknown>>(),
  ipAddress: varchar('ip_address', { length: 64 }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});
