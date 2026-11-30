export type TestOutcome =
  | 'passed'
  | 'failed'
  | 'blocked'
  | 'inconclusive'
  | 'not_evaluated'
  | 'unknown'
  | 'source_specific';

export interface TestRun {
  id: string;
  runId: string;
  campaignId: string;
  featureId: string;
  environment: string;
  softwareBuild?: string | null;
  vehiclePlatform?: string | null;
  sourceOutcome: TestOutcome;
  rawOutcome?: string | null;
  sourceSystem?: string | null;
  timeAlignment: 'verified' | 'offset_applied' | 'uncertain' | 'unavailable';
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
}

export interface TestRunDetail extends TestRun {
  artifacts: Array<{
    id: string;
    type: string;
    filename: string;
    qualityState: string;
    sizeBytes: number;
  }>;
  metrics: Array<{
    id: string;
    metricKey: string;
    value?: number | null;
    rawValue?: string | null;
    unit?: string | null;
    status?: string | null;
  }>;
}
