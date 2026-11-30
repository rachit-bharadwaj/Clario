export interface Campaign {
  id: string;
  externalId: string;
  name: string;
  description?: string | null;
  objective?: string | null;
  platform?: string | null;
  sourceSystem?: string | null;
  timeWindowStart?: string | null;
  timeWindowEnd?: string | null;
  createdAt: string;
}

export interface CampaignSummary {
  campaign: Campaign;
  totalRuns: number;
  outcomeBreakdown: Array<{ outcome: string; count: number }>;
  passRate: {
    numerator: number;
    denominator: number;
    value: number | null;
    note: string;
  };
}
