'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { runService } from '../services/runService';
import type { TestRunDetail } from '../types/run.types';
import { RunDetailCharts } from './RunDetailCharts';

export function RunDetail({ id }: { id: string }) {
  const [run, setRun] = useState<TestRunDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    runService
      .getOne(id)
      .then((data) => {
        setRun(data);
        setError(null);
      })
      .catch((err) => setError(err?.message || 'Failed to load test run'))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full rounded-lg" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      </div>
    );
  }
  if (error || !run) {
    return (
      <p className="text-sm text-destructive">{error ?? 'Run not found'}</p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              {run.runId}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-bold">
              Test Run Detail
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded bg-secondary px-3 py-1 text-sm font-medium">
              {run.sourceOutcome}
            </span>
            <Link
              href={`/runs/${run.id}/investigate`}
              className="whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Investigate (Video &amp; Logs) →
            </Link>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">Environment</dt>
            <dd className="font-medium">{run.environment}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Software Build</dt>
            <dd className="font-medium">{run.softwareBuild ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Vehicle / Platform</dt>
            <dd className="font-medium">{run.vehiclePlatform ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Time Alignment</dt>
            <dd className="font-medium">{run.timeAlignment}</dd>
          </div>
        </dl>
        <div className="mt-6">
          <RunDetailCharts run={run} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold">
            Metrics ({run.metrics.length})
          </h2>
          {run.metrics.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No metric observations recorded.
            </p>
          ) : (
            <ul className="mt-3 divide-y text-sm">
              {run.metrics.map((m) => (
                <li key={m.id} className="flex justify-between py-2">
                  <span className="font-mono">{m.metricKey}</span>
                  <span>
                    {m.value ?? m.rawValue ?? 'N/A'} {m.unit ?? ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold">
            Artifacts ({run.artifacts.length})
          </h2>
          {run.artifacts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No artifacts attached.
            </p>
          ) : (
            <ul className="mt-3 divide-y text-sm">
              {run.artifacts.map((a) => (
                <li key={a.id} className="flex justify-between py-2">
                  <span>{a.filename}</span>
                  <span className="text-xs text-muted-foreground">
                    {a.type} • {a.qualityState}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
