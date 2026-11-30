import { apiClient } from '@/shared/lib/axios';
import type { TestRun, TestRunDetail } from '../types/run.types';

export const runService = {
  async list(params?: {
    page?: number;
    limit?: number;
    search?: string;
    campaignId?: string;
    environment?: string;
    sourceOutcome?: string;
  }) {
    const res = await apiClient.get<{
      data: TestRun[];
      meta: { page: number; limit: number; total: number };
    }>('/runs', { params });
    return res.data;
  },

  async getOne(id: string): Promise<TestRunDetail> {
    const res = await apiClient.get<{ data: TestRunDetail }>(`/runs/${id}`);
    return res.data.data;
  },
};
