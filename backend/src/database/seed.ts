import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import mongoose from 'mongoose';
import postgres from 'postgres';
import * as schema from './postgres/schema/index.js';
import { ChainStageSchema } from './mongo/schemas/chain-stage.schema.js';
import { EventDataSchema } from './mongo/schemas/event-data.schema.js';
import { SignalSegmentSchema } from './mongo/schemas/signal-segment.schema.js';

async function seed() {
  const pgUrl = process.env.DATABASE_URL;
  const mongoUri = process.env.MONGODB_URI;
  if (!pgUrl || !mongoUri) {
    throw new Error('DATABASE_URL and MONGODB_URI must be set in backend/.env');
  }

  const client = postgres(pgUrl, { max: 1 });
  const db = drizzle(client, { schema });
  await mongoose.connect(mongoUri);

  const SignalModel = mongoose.model('SignalSegment', SignalSegmentSchema);
  const EventModel = mongoose.model('EventData', EventDataSchema);
  const ChainStageModel = mongoose.model('ChainStage', ChainStageSchema);

  console.log('Seeding PostgreSQL...');

  let [workspace] = await db.select().from(schema.workspaces).limit(1);
  if (!workspace) {
    [workspace] = await db
      .insert(schema.workspaces)
      .values({
        name: 'Default Workspace',
        slug: 'default',
        description: 'Synthetic ADAS validation workspace',
      })
      .returning();
  }

  const featureDefs = [
    { code: 'BSM', displayName: 'Blind Spot Monitoring', featureFamily: 'Lateral' },
    { code: 'CWA', displayName: 'Crosswalk Alert', featureFamily: 'VRU' },
    { code: 'LDP', displayName: 'Lane Departure Prevention', featureFamily: 'Lateral' },
    { code: 'CMSR', displayName: 'Collision Mitigation System Rear', featureFamily: 'Longitudinal' },
  ];

  const featureIds: string[] = [];
  for (const f of featureDefs) {
    const [row] = await db
      .insert(schema.adasFeatures)
      .values(f)
      .onConflictDoUpdate({
        target: schema.adasFeatures.code,
        set: { displayName: f.displayName },
      })
      .returning();
    featureIds.push(row.id);
  }

  const platforms = ['EVA2', 'MMA', 'MB.EA'];
  const sources = ['ADTF', 'CANoe', 'IRIS'];
  const campaignIds: string[] = [];

  for (let i = 1; i <= 10; i++) {
    const extId = `CAMP-2026-${String(i).padStart(2, '0')}`;
    const [row] = await db
      .insert(schema.campaigns)
      .values({
        externalId: extId,
        workspaceId: workspace.id,
        name: `ADAS Validation Campaign #${i}`,
        description: `Synthetic validation campaign ${i} across highway and urban scenarios.`,
        platform: platforms[i % platforms.length],
        sourceSystem: sources[i % sources.length],
      })
      .onConflictDoUpdate({
        target: schema.campaigns.externalId,
        set: { name: `ADAS Validation Campaign #${i}` },
      })
      .returning();
    campaignIds.push(row.id);
  }

  const environments = ['HIL', 'SIL', 'proving_ground', 'real_world'] as const;
  const builds = ['SW-2026.46.0', 'SW-2026.47.1'];
  const outcomes = ['passed', 'failed', 'inconclusive', 'blocked'] as const;
  const alignments = ['verified', 'offset_applied', 'unavailable'] as const;

  const insertedRuns: Array<{ id: string; runId: string }> = [];

  for (let i = 1; i <= 12; i++) {
    const runId = `SYN-RUN-2026-${String(i).padStart(4, '0')}`;
    const [row] = await db
      .insert(schema.testRuns)
      .values({
        runId,
        campaignId: campaignIds[(i - 1) % campaignIds.length],
        featureId: featureIds[(i - 1) % featureIds.length],
        environment: environments[(i - 1) % environments.length],
        softwareBuild: builds[i % builds.length],
        vehiclePlatform: `${platforms[i % platforms.length]}-Proto-0${(i % 4) + 1}`,
        sourceOutcome: outcomes[(i - 1) % outcomes.length],
        sourceSystem: sources[i % sources.length],
        timeAlignment: alignments[(i - 1) % alignments.length],
      })
      .onConflictDoUpdate({
        target: schema.testRuns.runId,
        set: { sourceOutcome: outcomes[(i - 1) % outcomes.length] },
      })
      .returning();
    insertedRuns.push({ id: row.id, runId: row.runId });
  }

  console.log('Seeding metrics, artifacts, and MongoDB for all runs...');
  for (let idx = 0; idx < insertedRuns.length; idx++) {
    const r = insertedRuns[idx];

    const existingMetrics = await db
      .select({ id: schema.metricObservations.id })
      .from(schema.metricObservations)
      .where(eq(schema.metricObservations.runId, r.id))
      .limit(1);

    if (existingMetrics.length === 0) {
      await db.insert(schema.metricObservations).values([
        {
          runId: r.id,
          metricKey: 'detection_latency_ms',
          value: 35 + (idx * 3.2),
          unit: 'ms',
          status: 'valid',
          source: 'ADTF',
        },
        {
          runId: r.id,
          metricKey: 'ttc_min_s',
          value: 1.8 + (idx * 0.15),
          unit: 's',
          status: 'valid',
          source: 'ADTF',
        },
      ]);
    }

    const existingArtifacts = await db
      .select({ id: schema.artifacts.id })
      .from(schema.artifacts)
      .where(eq(schema.artifacts.runId, r.id))
      .limit(1);

    if (existingArtifacts.length === 0) {
      await db.insert(schema.artifacts).values([
        {
          runId: r.id,
          type: 'video',
          filename: `${r.runId}_front_camera.mp4`,
          checksum: `sha256-placeholder-${r.runId}-vid`,
          sizeBytes: 14_250_000,
          mediaType: 'video/mp4',
          storageBucket: 'original-artifacts',
          storageKey: `runs/${r.runId}/front_camera.mp4`,
          source: 'ADTF',
          qualityState: 'valid',
        },
        {
          runId: r.id,
          type: 'signals',
          filename: `${r.runId}_signals.csv`,
          checksum: `sha256-placeholder-${r.runId}-csv`,
          sizeBytes: 1_840_000,
          mediaType: 'text/csv',
          storageBucket: 'original-artifacts',
          storageKey: `runs/${r.runId}/signals.csv`,
          source: 'ADTF',
          qualityState: 'valid',
        },
      ]);
    }

    if (!(await SignalModel.findOne({ runId: r.id }))) {
      await SignalModel.create([
        {
          runId: r.id,
          measurementId: `MEAS-${r.runId}`,
          signalKey: 'vehicle_speed',
          unit: 'km/h',
          startTime: 0,
          endTime: 30,
          sampleCount: 5,
          samples: [
            { t: 0, v: 80.2 },
            { t: 7.5, v: 82.0 },
            { t: 15, v: 84.5 },
            { t: 22.5, v: 83.1 },
            { t: 30, v: 81.0 },
          ],
          qualityFlags: ['valid'],
        },
        {
          runId: r.id,
          measurementId: `MEAS-${r.runId}`,
          signalKey: 'relative_distance',
          unit: 'm',
          startTime: 0,
          endTime: 30,
          sampleCount: 5,
          samples: [
            { t: 0, v: 45.0 },
            { t: 7.5, v: 32.4 },
            { t: 15, v: 18.2 },
            { t: 22.5, v: 24.6 },
            { t: 30, v: 38.0 },
          ],
          qualityFlags: ['valid'],
        },
      ]);
    }

    if (!(await EventModel.findOne({ runId: r.id }))) {
      await EventModel.create([
        {
          runId: r.id,
          sourceTimestamp: 14.2,
          normalizedTimestamp: 14.2,
          type: 'ADAS_ALERT',
          label: 'BSM_WARNING_ACTIVE',
          severity: 'warning',
        },
      ]);
    }

    if (!(await ChainStageModel.findOne({ runId: r.id }))) {
      await ChainStageModel.create([
        {
          runId: r.id,
          stageKey: 'ingest',
          status: 'completed',
          sourceSystem: 'ADTF',
          durationMs: 420,
        },
        {
          runId: r.id,
          stageKey: 'sync_check',
          status: 'completed',
          sourceSystem: 'Clario',
          durationMs: 115,
        },
      ]);
    }
  }

  console.log('Seed completed successfully (10 campaigns, 12 runs, metrics, artifacts, signals, events, chain stages).');
  await mongoose.disconnect();
  await client.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
