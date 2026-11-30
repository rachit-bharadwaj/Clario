import { create } from 'zustand';
import type { Campaign } from '../types/campaign.types';

interface CampaignStore {
  campaigns: Campaign[];
  total: number;
  isLoading: boolean;
  error: string | null;
  setCampaigns: (campaigns: Campaign[], total: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useCampaignStore = create<CampaignStore>((set) => ({
  campaigns: [],
  total: 0,
  isLoading: false,
  error: null,
  setCampaigns: (campaigns, total) =>
    set({ campaigns, total, isLoading: false, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
}));
