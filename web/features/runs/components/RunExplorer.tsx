'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { runService } from '../services/runService';
import type { TestRun } from '../types/run.types';

export function RunExplorer({ campaignId }: { campaignId?: string }) {
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [search, setSearch] = useState('');
  const [environment, setEnvironment] = useState('');
  const [outcome, setOutcome] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    runService
      .list({
        campaignId,
        search: search || undefined,
        environment: environment || undefined,
        sourceOutcome: outcome || undefined,
      })
      .then((res) => {
        setRuns(res.data);
        setError(null);
      })
      .catch((err) => setError(err?.message || 'Failed to load runs'))
      .finally(() => setIsLoading(false));
  }, [campaignId, search, environment, outcome]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search run ID or build..."
          className="w-full max-w-xs rounded-md border bg-background px-3 py-2 text-sm"
        />
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="">All environments</option>
          <option value="HIL">HIL</option>
          <option value="SIL">SIL</option>
          <option value="real_world">Real World</option>
          <option value="proving_ground">Proving Ground</option>
        </select>
        <select
          value={outcome}
          onChange={(e) => setOutcome(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="">All outcomes</option>
          <option value="passed">Passed</option>
          <option value="failed">Failed</option>
          <option value="blocked">Blocked</option>
          <option value="inconclusive">Inconclusive</option>
          <option value="not_evaluated">Not Evaluated</option>
          <option value="unknown">Unknown</option>
        </select>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading test runs...</p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!isLoading && !error && runs.length === 0 && (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No test runs match the current filters.
        </div>
      )}

      {runs.length > 0 && (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Run ID</th>
                <th className="px-4 py-3">Environment</th>
                <th className="px-4 py-3">Build</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">Time Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {runs.map((run) => (
                <tr key={run.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-mono text-xs">
                    <Link
                      href={`/runs/${run.id}`}
                      className="text-primary hover:underline"
                    >
                      {run.runId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{run.environment}</td>
                  <td className="px-4 py-3">{run.softwareBuild ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium">
                      {run.sourceOutcome}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {run.timeAlignment}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
