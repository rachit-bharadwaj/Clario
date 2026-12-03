'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { runService } from '../services/runService';
import type { TestOutcome, TestRun } from '../types/run.types';

const OUTCOME_BADGE_CLASSES: Record<TestOutcome, string> = {
  passed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  failed: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  blocked: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  inconclusive: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  not_evaluated: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  unknown: 'bg-slate-500/15 text-slate-600 dark:text-slate-400',
  source_specific: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
};

export function RunExplorer({ campaignId }: { campaignId?: string }) {
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [search, setSearch] = useState('');
  const [environment, setEnvironment] = useState('');
  const [outcome, setOutcome] = useState('');
  const [adasFeature, setAdasFeature] = useState('');
  const [sensor, setSensor] = useState('');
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

  const filteredRuns = runs.filter((run) => {
    const haystack = `${run.runId} ${run.featureId} ${run.sourceSystem ?? ''} ${run.vehiclePlatform ?? ''}`.toUpperCase();
    if (adasFeature && !haystack.includes(adasFeature)) {
      return false;
    }
    if (sensor) {
      const inferredSensor =
        haystack.includes('RADAR') && haystack.includes('CAM')
          ? 'FUSION'
          : haystack.includes('RADAR')
            ? 'RADAR'
            : haystack.includes('CAM')
              ? 'CAMERA'
              : 'FUSION';
      if (inferredSensor !== sensor) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex w-full max-w-xs flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">
            Search
          </label>
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search run ID or build..."
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">
            Environment
          </label>
          <Select
            value={environment || 'all'}
            onValueChange={(v) => setEnvironment(v === 'all' || !v ? '' : v)}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All environments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All environments</SelectItem>
              <SelectItem value="HIL">HIL</SelectItem>
              <SelectItem value="SIL">SIL</SelectItem>
              <SelectItem value="real_world">Real World</SelectItem>
              <SelectItem value="proving_ground">Proving Ground</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">
            Outcome
          </label>
          <Select
            value={outcome || 'all'}
            onValueChange={(v) => setOutcome(v === 'all' || !v ? '' : v)}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All outcomes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All outcomes</SelectItem>
              <SelectItem value="passed">Passed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
              <SelectItem value="inconclusive">Inconclusive</SelectItem>
              <SelectItem value="not_evaluated">Not Evaluated</SelectItem>
              <SelectItem value="unknown">Unknown</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">
            ADAS Feature
          </label>
          <Select
            value={adasFeature || 'all'}
            onValueChange={(v) => setAdasFeature(v === 'all' || !v ? '' : v)}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All features" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All features</SelectItem>
              <SelectItem value="BSM">BSM (Blind Spot)</SelectItem>
              <SelectItem value="CWA">CWA (Cross Walk)</SelectItem>
              <SelectItem value="LDP">LDP (Lane Dep.)</SelectItem>
              <SelectItem value="CMSR">CMSR (Rear Coll.)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">
            Sensor Modality
          </label>
          <Select
            value={sensor || 'all'}
            onValueChange={(v) => setSensor(v === 'all' || !v ? '' : v)}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All sensors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sensors</SelectItem>
              <SelectItem value="RADAR">Radar</SelectItem>
              <SelectItem value="CAMERA">Camera</SelectItem>
              <SelectItem value="FUSION">Radar + Camera</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-2 rounded-lg border p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {!isLoading && !error && filteredRuns.length === 0 && (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No test runs match the current filters.
        </div>
      )}

      {filteredRuns.length > 0 && (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Run ID</th>
                <th className="px-4 py-3">Environment</th>
                <th className="px-4 py-3">Build</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">Time Sync</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredRuns.map((run) => (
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
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        OUTCOME_BADGE_CLASSES[run.sourceOutcome] ??
                        'bg-secondary text-secondary-foreground'
                      }`}
                    >
                      {run.sourceOutcome}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {run.timeAlignment}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/runs/${run.id}/investigate`}
                      className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                    >
                      Investigate →
                    </Link>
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
