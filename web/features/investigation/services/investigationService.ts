import { apiClient } from '@/shared/lib/axios';

export interface SignalDefinition {
  signalKey: string;
  unit?: string;
  startTime: number;
  endTime: number;
  sampleCount: number;
  qualityFlags: string[];
}

export interface SignalWindow {
  runId: string;
  signalKey: string;
  unit: string | null;
  window: { start: number; end: number };
  rawSampleCount: number;
  returnedCount: number;
  downsamplingMethod: string;
  points: Array<{ t: number; v: number }>;
}

export interface RunEvent {
  _id: string;
  sourceTimestamp: number;
  normalizedTimestamp?: number;
  type: string;
  label: string;
  severity: string;
}

export interface RunAnnotation {
  id: string;
  text: string;
  timeRangeStart?: number | null;
  timeRangeEnd?: number | null;
  createdAt: string;
}

export const investigationService = {
  async listSignals(runId: string): Promise<SignalDefinition[]> {
    const res = await apiClient.get<{ data: SignalDefinition[] }>(
      `/runs/${runId}/signals`,
    );
    return res.data.data;
  },

  async getSignalWindow(
    runId: string,
    key: string,
    start: number,
    end: number,
  ): Promise<SignalWindow> {
    const res = await apiClient.get<{ data: SignalWindow }>(
      `/runs/${runId}/signals/${key}/window`,
      { params: { start, end } },
    );
    return res.data.data;
  },

  async listEvents(runId: string): Promise<RunEvent[]> {
    const res = await apiClient.get<{ data: RunEvent[] }>(
      `/runs/${runId}/events`,
    );
    return res.data.data;
  },

  async listAnnotations(runId: string): Promise<RunAnnotation[]> {
    const res = await apiClient.get<{ data: RunAnnotation[] }>(
      `/runs/${runId}/annotations`,
    );
    return res.data.data;
  },

  async createAnnotation(
    runId: string,
    payload: { text: string; timeRangeStart?: number; timeRangeEnd?: number },
  ): Promise<RunAnnotation> {
    const res = await apiClient.post<{ data: RunAnnotation }>(
      `/runs/${runId}/annotations`,
      payload,
    );
    return res.data.data;
  },

  async exportReport(runId: string) {
    const res = await apiClient.get(`/reports/runs/${runId}/export`);
    return res.data.data;
  },
};
