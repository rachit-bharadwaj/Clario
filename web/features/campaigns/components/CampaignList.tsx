'use client';

import { useEffect, useState } from 'react';
import { campaignService } from '../services/campaignService';
import { useCampaignStore } from '../stores/campaignStore';
import { CampaignCard } from './CampaignCard';

export function CampaignList() {
  const { campaigns, isLoading, error, setCampaigns, setLoading, setError } =
    useCampaignStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    campaignService
      .list({ search: search || undefined })
      .then((res) => setCampaigns(res.data, res.meta.total))
      .catch((err) => setError(err?.message || 'Failed to load campaigns'));
  }, [search, setCampaigns, setLoading, setError]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search campaigns by name or ID..."
          className="w-full max-w-sm rounded-md border bg-background px-3 py-2 text-sm"
        />
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading campaigns...</p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!isLoading && !error && campaigns.length === 0 && (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No campaigns found. Import a validation package or create a campaign
          via the API.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} campaign={c} />
        ))}
      </div>
    </div>
  );
}
