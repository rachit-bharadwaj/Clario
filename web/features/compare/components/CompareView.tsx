'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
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
  bestBuilds: string[];
  passRateDelta: number | null;
  groups: CompareGroup[];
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
  const [selectedBuilds, setSelectedBuilds] = useState<string[]>(['', '']);
  const [searchTerms, setSearchTerms] = useState<Record<number, string>>({});
  const [envSearch, setEnvSearch] = useState('');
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
          setSelectedBuilds([res.data.data[0], res.data.data[1]]);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingBuilds(false));
  }, []);

  function updateBuild(index: number, value: string) {
    setSelectedBuilds((prev) => prev.map((b, i) => (i === index ? value : b)));
  }

  function addBuildSlot() {
    setSelectedBuilds((prev) => [...prev, builds[0] ?? '']);
  }

  function removeBuildSlot(index: number) {
    if (selectedBuilds.length <= 2) return;
    setSelectedBuilds((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCompare(e: React.FormEvent) {
    e.preventDefault();
    const valid = selectedBuilds.filter(Boolean);
    if (valid.length < 2) return;
    setIsLoading(true);
    try {
      const res = await apiClient.get<{ data: CompareResult }>('/compare', {
        params: {
          builds: valid.join(','),
          environment: environment || undefined,
        },
      });
      setResult(res.data.data);
    } finally {
      setIsLoading(false);
    }
  }

  const envOptions = ENV_OPTIONS.filter((o) =>
    o.label.toLowerCase().includes(envSearch.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <form onSubmit={handleCompare} className="flex flex-wrap items-end gap-3">
        {selectedBuilds.map((selected, idx) => {
          const term = searchTerms[idx] ?? '';
          const filtered = builds.filter((b) =>
            b.toLowerCase().includes(term.toLowerCase()),
          );
          return (
            <div key={idx} className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Build {idx + 1}
              </label>
              <div className="flex items-center gap-1">
                <Select
                  value={selected}
                  onValueChange={(v) => updateBuild(idx, v ?? '')}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue
                      placeholder={
                        isLoadingBuilds ? 'Loading builds...' : `Build ${idx + 1}`
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="p-1.5">
                      <Input
                        value={term}
                        onChange={(e) =>
                          setSearchTerms((prev) => ({
                            ...prev,
                            [idx]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => e.stopPropagation()}
                        placeholder="Search build..."
                        className="h-8 text-xs"
                      />
                    </div>
                    {isLoadingBuilds ? (
                      <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-muted-foreground">
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                        Loading builds...
                      </div>
                    ) : filtered.length === 0 ? (
                      <div className="px-3 py-2.5 text-xs text-muted-foreground">
                        No builds found
                      </div>
                    ) : (
                      filtered.map((b) => (
                        <SelectItem key={`slot-${idx}-${b}`} value={b}>
                          {b}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {selectedBuilds.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeBuildSlot(idx)}
                    aria-label="Remove build"
                  >
                    ×
                  </Button>
                )}
              </div>
            </div>
          );
        })}

        <Button type="button" variant="outline" size="sm" onClick={addBuildSlot}>
          + Add Build
        </Button>

        <div className="flex flex-col gap-1.5">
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
        </div>

        <Button
          type="submit"
          disabled={
            isLoading ||
            isLoadingBuilds ||
            selectedBuilds.filter(Boolean).length < 2
          }
        >
          {isLoading ? 'Comparing...' : 'Compare'}
        </Button>
      </form>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {selectedBuilds.map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && !result && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-card/30 p-8 text-center">
          <div className="relative w-full max-w-2xl [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_100%)]">
            <Image
              src="/images/compare-empty.jpg"
              alt="Side-by-side ADAS software build comparison illustration"
              width={800}
              height={500}
              className="h-auto w-full object-contain"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Select builds above and click <strong>Compare</strong>
          </p>
        </div>
      )}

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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...result.groups]
              .sort((a, b) => (b.passRate ?? -1) - (a.passRate ?? -1))
              .map((data, idx) => {
              const isBetter = result.bestBuilds.includes(data.build);
              return (
                <div
                  key={`${data.build}-${idx}`}
                  className={
                    isBetter
                      ? 'card-perimeter-beam-emerald space-y-4 rounded-lg border bg-card p-5'
                      : 'space-y-4 rounded-lg border bg-card p-5'
                  }
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-[11px] text-muted-foreground">
                          BUILD {idx + 1}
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
