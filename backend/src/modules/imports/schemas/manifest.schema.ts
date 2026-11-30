import { z } from 'zod';

export const SUPPORTED_SCHEMA_VERSIONS = ['1.0'] as const;

export const checksumEntrySchema = z.object({
  path: z.string().min(1),
  algorithm: z.enum(['sha256']),
  value: z.string().min(1),
});

export const manifestRunEntrySchema = z.object({
  runId: z.string().min(1),
  metadata: z.string().min(1),
  metrics: z.string().optional(),
  events: z.string().optional(),
  signals: z.array(z.string()).optional(),
  artifacts: z.array(z.string()).optional(),
  chainStages: z.string().optional(),
});

export const packageManifestSchema = z.object({
  schemaVersion: z.enum(SUPPORTED_SCHEMA_VERSIONS),
  packageId: z.string().min(1),
  createdAt: z.string().datetime(),
  source: z.object({
    system: z.string().min(1),
    toolVersion: z.string().optional(),
    isSynthetic: z.boolean().optional().default(false),
  }),
  campaign: z.string().min(1),
  runs: z.array(manifestRunEntrySchema).min(1),
  checksums: z.array(checksumEntrySchema).optional().default([]),
});

export type PackageManifestInput = z.infer<typeof packageManifestSchema>;
