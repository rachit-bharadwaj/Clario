'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { runService } from '@/features/runs/services/runService';
import type { TestRun } from '@/features/runs/types/run.types';

const ADAS_FEATURES = [
  { code: 'BSM', name: 'Blind Spot Monitoring', sensors: ['RADAR', 'FUSION'] },
  { code: 'CWA', name: 'Cross Walk Alert', sensors: ['CAMERA', 'FUSION'] },
  { code: 'LDP', name: 'Lane Departure Prevention', sensors: ['CAMERA', 'FUSION'] },
  { code: 'CMSR', name: 'Collision Mitigation Rear', sensors: ['RADAR', 'FUSION'] },
] as const;

const ENVIRONMENTS = [
  { key: 'HIL', label: 'HIL (dSPACE / CANoe)' },
  { key: 'SIL', label: 'SIL (ADTF / Virtual)' },
  { key: 'proving_ground', label: 'Proving Ground' },
  { key: 'real_world', label: 'Real-World Fleet' },
] as const;

interface MatrixCell {
  total: number;
  passed: number;
  failed: number;
  coveragePct: number;
  isLive: boolean;
}

const BASELINE_MATRIX: Record<string, Record<string, Omit<MatrixCell, 'isLive'>>> = {
  BSM: {
    HIL: { total: 42, passed: 40, failed: 2, coveragePct: 95 },
    SIL: { total: 120, passed: 116, failed: 4, coveragePct: 97 },
    proving_ground: { total: 18, passed: 16, failed: 2, coveragePct: 89 },
    real_world: { total: 64, passed: 58, failed: 6, coveragePct: 91 },
  },
  CWA: {
    HIL: { total: 28, passed: 24, failed: 4, coveragePct: 86 },
    SIL: { total: 85, passed: 79, failed: 6, coveragePct: 93 },
    proving_ground: { total: 12, passed: 9, failed: 3, coveragePct: 75 },
    real_world: { total: 31, passed: 21, failed: 10, coveragePct: 68 },
  },
  LDP: {
    HIL: { total: 50, passed: 48, failed: 2, coveragePct: 96 },
    SIL: { total: 140, passed: 135, failed: 5, coveragePct: 96 },
    proving_ground: { total: 24, passed: 22, failed: 2, coveragePct: 92 },
    real_world: { total: 88, passed: 78, failed: 10, coveragePct: 89 },
  },
  CMSR: {
    HIL: { total: 34, passed: 30, failed: 4, coveragePct: 88 },
    SIL: { total: 92, passed: 83, failed: 9, coveragePct: 90 },
    proving_ground: { total: 10, passed: 6, failed: 4, coveragePct: 60 },
    real_world: { total: 19, passed: 14, failed: 5, coveragePct: 74 },
  },
};

function cellBadgeClass(pct: number) {
  if (pct >= 90) return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  if (pct >= 75) return 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
  return 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300';
}

export default function CoveragePage() {
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [sensorFilter, setSensorFilter] = useState<string>('all');

  useEffect(() => {
    runService
      .list({ limit: 100 })
      .then((res) => setRuns(res.data))
      .catch(() => setRuns([]));
  }, []);

  const visibleFeatures = useMemo(() => {
    if (sensorFilter === 'all') return ADAS_FEATURES;
    return ADAS_FEATURES.filter((f) =>
      (f.sensors as readonly string[]).includes(sensorFilter),
    );
  }, [sensorFilter]);

  const matrix = useMemo(() => {
    const result: Record<string, Record<string, MatrixCell>> = {};
    for (const feat of ADAS_FEATURES) {
      result[feat.code] = {};
      for (const env of ENVIRONMENTS) {
        const matching = runs.filter((r) => {
          const hay = `${r.runId} ${r.featureId}`.toUpperCase();
          return hay.includes(feat.code) && r.environment === env.key;
        });

        if (matching.length > 0) {
          const passed = matching.filter((r) => r.sourceOutcome === 'passed').length;
          const failed = matching.filter((r) => r.sourceOutcome === 'failed').length;
          const coveragePct = Math.round((passed / matching.length) * 100);
          result[feat.code][env.key] = {
            total: matching.length,
            passed,
            failed,
            coveragePct,
            isLive: true,
          };
        } else {
          result[feat.code][env.key] = {
            ...BASELINE_MATRIX[feat.code][env.key],
            isLive: false,
          };
        }
      }
    }
    return result;
  }, [runs]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            System-Level Validation Coverage
          </p>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            ADAS Feature × Environment Matrix
          </h1>
          <p className="text-sm text-muted-foreground">
            Track validation coverage and pass rates across HIL, SIL, Proving Ground, and Real-World fleets.
          </p>
        </div>

        <div className="flex items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-muted-foreground">
              Sensor Modality
            </label>
            <Select value={sensorFilter} onValueChange={(v) => setSensorFilter(v || 'all')}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All sensor modalities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sensor modalities</SelectItem>
                <SelectItem value="RADAR">Radar</SelectItem>
                <SelectItem value="CAMERA">Camera</SelectItem>
                <SelectItem value="FUSION">Radar + Camera Fusion</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Link
            href="/runs"
            className="rounded-md border px-3 py-2 text-xs font-medium hover:bg-muted"
          >
            Open Run Explorer →
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">ADAS Feature</th>
              {ENVIRONMENTS.map((env) => (
                <th key={env.key} className="px-4 py-3">
                  {env.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {visibleFeatures.map((feat) => (
              <tr key={feat.code} className="hover:bg-muted/20">
                <td className="px-4 py-4">
                  <div className="font-mono text-xs font-semibold text-primary">
                    {feat.code}
                  </div>
                  <div className="text-sm font-medium">{feat.name}</div>
                  <div className="mt-1 flex gap-1.5">
                    {feat.sensors.map((s) => (
                      <span
                        key={s}
                        className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-secondary-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </td>
                {ENVIRONMENTS.map((env) => {
                  const cell = matrix[feat.code][env.key];
                  return (
                    <td key={env.key} className="px-4 py-4">
                      <div
                        className={`rounded-lg border p-3 ${cellBadgeClass(cell.coveragePct)}`}
                      >
                        <div className="flex items-baseline justify-between">
                          <span className="font-heading text-lg font-bold">
                            {cell.coveragePct}%
                          </span>
                          <span className="font-mono text-[10px] uppercase opacity-75">
                            {cell.isLive ? 'Live' : 'Baseline'}
                          </span>
                        </div>
                        <div className="mt-1 text-xs opacity-90">
                          {cell.passed}/{cell.total} passed • {cell.failed} failed
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
