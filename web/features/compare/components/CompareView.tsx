'use client';

import { useState } from 'react';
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
  breakdown: Array<{ outcome: string; count: number }>;
}

interface CompareResult {
  scope: { environment: string };
  comparable: boolean;
  warnings: string[];
  baseline: CompareGroup;
  target: CompareGroup;
}

export function CompareView() {
  const [baselineBuild, setBaselineBuild] = useState('');
  const [targetBuild, setTargetBuild] = useState('');
  const [environment, setEnvironment] = useState('');
  const [result, setResult] = useState<CompareResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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
          value={baselineBuild}
          onChange={(e) => setBaselineBuild(e.target.value)}
          placeholder="Baseline build (e.g. SW-2026.46.0)"
          className="w-60"
        />
        <Input
          value={targetBuild}
          onChange={(e) => setTargetBuild(e.target.value)}
          placeholder="Target build (e.g. SW-2026.47.1)"
          className="w-60"
        />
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
        <Button type="submit" disabled={isLoading}>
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

          <div className="grid gap-4 sm:grid-cols-2">
            {[result.baseline, result.target].map((g) => (
              <div key={g.build} className="rounded-lg border bg-card p-5">
                <h3 className="font-heading text-lg font-semibold">{g.build}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Passed: {g.passed} / {g.total}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
