'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiClient } from '@/shared/lib/axios';

interface CompareGroup {
  build: string;
  total: number;
  passed: number;
  failed: number;
  passRate: number | null;
  environments: string[];
  platforms: string[];
  breakdown: Array<{ outcome: string; count: number }>;
}

interface CompareResult {
  scope: { environment: string };
  comparable: boolean;
  warnings: string[];
  passRateDelta: number | null;
  baseline: CompareGroup;
  target: CompareGroup;
}

const ENV_OPTIONS = [
  { value: 'all', label: 'All environments' },
  { value: 'HIL', label: 'HIL' },
  { value: 'SIL', label: 'SIL' },
  { value: 'real_world', label: 'Real World' },
  { value: 'proving_ground', label: 'Proving Ground' },
];

export function CompareView() {
  const [builds, setBuilds] = useState<string[]>([]);
  const [isLoadingBuilds, setIsLoadingBuilds] = useState(true);
  const [baseSearch, setBaseSearch] = useState('');
  const [targetSearch, setTargetSearch] = useState('');
  const [envSearch, setEnvSearch] = useState('');
  const [baselineBuild, setBaselineBuild] = useState('');
  const [targetBuild, setTargetBuild] = useState('');
  const [environment, setEnvironment] = useState('');
  const [result, setResult] = useState<CompareResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoadingBuilds(true);
    apiClient
      .get<{ data: string[] }>('/compare/builds')
      .then((res) => {
        setBuilds(res.data.data);
        if (res.data.data.length >= 2) {
          setBaselineBuild(res.data.data[0]);
          setTargetBuild(res.data.data[1]);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingBuilds(false));
  }, []);

  async function handleCompare(e: React.FormEvent) {
    e.preventDefault();
    if (!baselineBuild || !targetBuild) return;
    setIsLoading(true);
    try {
      const res = await apiClient.get<{ data: CompareResult }>('/compare', {
        params: {
          baselineBuild,
          targetBuild,
          environment: environment || undefined,
        },
      });
      setResult(res.data.data);
    } finally {
      setIsLoading(false);
    }
  }

  const baseOptions = builds.filter((b) =>
    b.toLowerCase().includes(baseSearch.toLowerCase()),
  );
  const targetOptions = builds.filter((b) =>
    b.toLowerCase().includes(targetSearch.toLowerCase()),
  );
  const envOptions = ENV_OPTIONS.filter((o) =>
    o.label.toLowerCase().includes(envSearch.toLowerCase()),
  );

  const betterSide =
    result &&
    result.baseline.passRate !== null &&
    result.target.passRate !== null &&
    result.baseline.passRate !== result.target.passRate
      ? result.baseline.passRate > result.target.passRate
        ? 'BASELINE'
        : 'TARGET'
      : null;

  return (
    <div className="space-y-6">
      <form onSubmit={handleCompare} className="flex flex-wrap items-center gap-3">
        <Select
          value={baselineBuild}
          onValueChange={(v) => setBaselineBuild(v ?? '')}
        >
          <SelectTrigger className="w-52">
            <SelectValue
              placeholder={isLoadingBuilds ? 'Loading builds...' : 'Baseline build'}
            />
          </SelectTrigger>
          <SelectContent>
            <div className="p-1.5">
              <Input
                value={baseSearch}
                onChange={(e) => setBaseSearch(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="Search baseline..."
                className="h-8 text-xs"
              />
            </div>
            {isLoadingBuilds ? (
              <div className="px-3 py-2 text-xs text-muted-foreground">
                Loading options...
              </div>
            ) : (
              baseOptions.map((b) => (
                <SelectItem key={`base-${b}`} value={b}>
                  {b}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

        <Select
          value={targetBuild}
          onValueChange={(v) => setTargetBuild(v ?? '')}
        >
          <SelectTrigger className="w-52">
            <SelectValue
              placeholder={isLoadingBuilds ? 'Loading builds...' : 'Target build'}
            />
          </SelectTrigger>
          <SelectContent>
            <div className="p-1.5">
              <Input
                value={targetSearch}
                onChange={(e) => setTargetSearch(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="Search target..."
                className="h-8 text-xs"
              />
            </div>
            {isLoadingBuilds ? (
              <div className="px-3 py-2 text-xs text-muted-foreground">
                Loading options...
              </div>
            ) : (
              targetOptions.map((b) => (
                <SelectItem key={`target-${b}`} value={b}>
                  {b}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

        <Select
          value={environment || 'all'}
          onValueChange={(v) => setEnvironment(v === 'all' || !v ? '' : v)}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All environments" />
          </SelectTrigger>
          <SelectContent>
            <div className="p-1.5">
              <Input
                value={envSearch}
                onChange={(e) => setEnvSearch(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="Search environment..."
                className="h-8 text-xs"
              />
            </div>
            {envOptions.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="submit"
          disabled={isLoading || isLoadingBuilds || !baselineBuild || !targetBuild}
        >
          {isLoading ? 'Comparing...' : 'Compare'}
        </Button>
      </form>

      {result && (
        <div className="space-y-4">
          {result.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
              <ul className="list-disc pl-5">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {result.passRateDelta !== null && (
            <div className="rounded-lg border bg-card px-4 py-3 text-sm">
              Pass Rate Delta ({result.target.build} vs {result.baseline.build}):{' '}
              <span
                className={
                  result.passRateDelta >= 0
                    ? 'font-semibold text-emerald-600'
                    : 'font-semibold text-destructive'
                }
              >
                {result.passRateDelta >= 0 ? '+' : ''}
                {result.passRateDelta}%
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: 'BASELINE', data: result.baseline },
              { label: 'TARGET', data: result.target },
            ].map(({ label, data }) => {
              const isBetter = betterSide === label;
              return (
                <div
                  key={label}
                  className={
                    isBetter
                      ? 'card-perimeter-beam-emerald space-y-4 rounded-lg border border-emerald-500/30 bg-emerald-500/[0.03] p-5'
                      : 'space-y-4 rounded-lg border bg-card p-5'
                  }
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {label}
                        </p>
                        {isBetter && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            Higher Pass Rate
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading text-lg font-semibold">
                        {data.build}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="font-heading text-2xl font-bold">
                        {data.passRate !== null ? `${data.passRate}%` : 'N/A'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {data.passed} / {data.total} passed
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {data.breakdown.map((b) => {
                      const chipStyle =
                        b.outcome === 'passed'
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : b.outcome === 'failed'
                            ? 'bg-red-500/12 text-red-700 dark:text-red-300'
                            : b.outcome === 'blocked'
                              ? 'bg-orange-500/12 text-orange-700 dark:text-orange-300'
                              : b.outcome === 'inconclusive'
                                ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                                : 'bg-secondary text-secondary-foreground';
                      return (
                        <span
                          key={b.outcome}
                          className={`rounded-md px-2.5 py-0.5 text-xs font-normal ${chipStyle}`}
                        >
                          {b.outcome}: {b.count}
                        </span>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t pt-3 text-xs text-muted-foreground">
                    <div>
                      <span className="block font-medium text-foreground">
                        Environments
                      </span>
                      {data.environments.join(', ') || '—'}
                    </div>
                    <div>
                      <span className="block font-medium text-foreground">
                        Platforms
                      </span>
                      {data.platforms.join(', ') || '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
