'use client';

import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/shared/lib/axios';

interface StageSummary {
  _id: { stageKey: string; status: string };
  count: number;
  avgDurationMs?: number;
}

export default function DataChainPage() {
  const [stages, setStages] = useState<StageSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<{ data: StageSummary[] }>('/data-chain/summary')
      .then((res) => setStages(res.data.data))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Data Chain</h1>
        <p className="text-sm text-muted-foreground">
          Ingestion and processing stage health (separate from ADAS functional
          outcomes).
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2 rounded-lg border bg-card p-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
          ))}
        </div>
      ) : stages.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No data-chain stage records imported yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((s, idx) => (
            <div key={idx} className="rounded-lg border bg-card p-4">
              <p className="font-mono text-sm font-semibold">
                {s._id.stageKey}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Status: {s._id.status} • Count: {s.count}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
