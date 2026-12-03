'use client';

import { Search01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Campaigns</h1>
          <p className="text-sm text-muted-foreground">
            Browse ADAS validation campaigns and drill down into test runs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64 sm:w-72">
            <HugeiconsIcon
              icon={Search01Icon}
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campaigns by name or ID..."
              className="pl-9"
            />
          </div>
          <Link href="/imports">
            <Button>+ Import Package</Button>
          </Link>
        </div>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3 rounded-lg border bg-card p-5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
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
