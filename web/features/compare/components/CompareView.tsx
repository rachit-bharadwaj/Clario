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

export function CompareView() {
  const [builds, setBuilds] = useState<string[]>([]);
  const [buildSearch, setBuildSearch] = useState('');
  const [baselineBuild, setBaselineBuild] = useState('');
  const [targetBuild, setTargetBuild] = useState('');
  const [environment, setEnvironment] = useState('');
  const [result, setResult] = useState<CompareResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    apiClient
      .get<{ data: string[] }>('/compare/builds')
      .then((res) => {
        setBuilds(res.data.data);
        if (res.data.data.length >= 2) {
          setBaselineBuild(res.data.data[0]);
          setTargetBuild(res.data.data[1]);
        }
      })
      .catch(() => {});
  }, []);

  const filteredBuilds = builds.filter((b) =>
    b.toLowerCase().includes(buildSearch.toLowerCase()),
  );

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

  return (
    <div className="space-y-6">
      <form onSubmit={handleCompare} className="flex flex-wrap items-center gap-3">
        <Input
          value={buildSearch}
          onChange={(e) => setBuildSearch(e.target.value)}
          placeholder="Filter builds..."
          className="w-44"
        />

        <Select
          value={baselineBuild}
          onValueChange={(v) => setBaselineBuild(v ?? '')}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Baseline build" />
          </SelectTrigger>
          <SelectContent>
            {filteredBuilds.map((b) => (
              <SelectItem key={`base-${b}`} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={targetBuild}
          onValueChange={(v) => setTargetBuild(v ?? '')}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Target build" />
          </SelectTrigger>
          <SelectContent>
            {filteredBuilds.map((b) => (
              <SelectItem key={`target-${b}`} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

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

        <Button type="submit" disabled={isLoading || !baselineBuild || !targetBuild}>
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
            ].map(({ label, data }) => (
              <div key={label} className="space-y-4 rounded-lg border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {label}
                    </p>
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
                  {data.breakdown.map((b) => (
                    <span
                      key={b.outcome}
                      className="rounded bg-secondary px-2 py-0.5 text-xs font-medium"
                    >
                      {b.outcome}: {b.count}
                    </span>
                  ))}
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
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
