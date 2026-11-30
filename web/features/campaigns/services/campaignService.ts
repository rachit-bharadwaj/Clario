import { apiClient } from '@/shared/lib/axios';
import type { Campaign, CampaignSummary } from '../types/campaign.types';

export const campaignService = {
  async list(params?: { page?: number; limit?: number; search?: string }) {
    const res = await apiClient.get<{
      data: Campaign[];
      meta: { page: number; limit: number; total: number };
    }>('/campaigns', { params });
    return res.data;
  },

  async getSummary(id: string): Promise<CampaignSummary> {
    const res = await apiClient.get<{ data: CampaignSummary }>(
      `/campaigns/${id}/summary`,
    );
    return res.data.data;
  },
};
