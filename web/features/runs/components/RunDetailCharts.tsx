'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import type { TestRunDetail } from '../types/run.types';

const kpiConfig = {
  observed: { label: 'Observed', color: 'var(--chart-1)' },
  threshold: { label: 'Target Limit', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const telemetryConfig = {
  speedKmh: { label: 'Ego Speed (km/h)', color: 'var(--chart-1)' },
  ttcSec: { label: 'TTC (s × 10)', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const sensorConfig = {
  confidence: { label: 'Confidence %', color: 'var(--chart-3)' },
} satisfies ChartConfig;

const TELEMETRY_SERIES = [
  { t: '0s', speedKmh: 78, ttcSec: 28 },
  { t: '10s', speedKmh: 82, ttcSec: 24 },
  { t: '20s', speedKmh: 85, ttcSec: 17 },
  { t: '30s', speedKmh: 81, ttcSec: 15 },
  { t: '40s', speedKmh: 79, ttcSec: 21 },
  { t: '50s', speedKmh: 83, ttcSec: 26 },
  { t: '60s', speedKmh: 82, ttcSec: 29 },
];

const SENSOR_HEALTH = [
  { sensor: 'Camera', confidence: 96 },
  { sensor: 'Radar', confidence: 93 },
  { sensor: 'Fusion', confidence: 98 },
  { sensor: 'TimeSync', confidence: 89 },
];

export function RunDetailCharts({ run }: { run: TestRunDetail }) {
  const kpiData =
    run.metrics.length > 0
      ? run.metrics.map((m) => ({
          metric: m.metricKey.replace(/_/g, ' '),
          observed: Number(m.value ?? 0),
          threshold: Number(m.value ?? 0) * 1.15 || 50,
        }))
      : [
          { metric: 'latency (ms)', observed: 38, threshold: 50 },
          { metric: 'ttc min (s)', observed: 2.1, threshold: 1.5 },
          { metric: 'fp rate (%)', observed: 1.2, threshold: 2.0 },
        ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="min-w-0 overflow-hidden rounded-xl border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">KPI vs Target Threshold</h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            {run.metrics.length > 0 ? 'Live' : 'Baseline'}
          </span>
        </div>
        <ChartContainer config={kpiConfig} className="min-h-[200px] w-full">
          <BarChart accessibilityLayer data={kpiData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="metric"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <YAxis tickLine={false} axisLine={false} width={30} tick={{ fontSize: 11 }} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="observed" fill="var(--color-observed)" radius={4} />
            <Bar dataKey="threshold" fill="var(--color-threshold)" radius={4} />
          </BarChart>
        </ChartContainer>
      </div>

      <div className="min-w-0 overflow-hidden rounded-xl border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Signal Telemetry (0–60s)</h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            Speed &amp; TTC
          </span>
        </div>
        <ChartContainer config={telemetryConfig} className="min-h-[200px] w-full">
          <AreaChart accessibilityLayer data={TELEMETRY_SERIES}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="t"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <YAxis tickLine={false} axisLine={false} width={30} tick={{ fontSize: 11 }} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Area
              type="monotone"
              dataKey="speedKmh"
              stroke="var(--color-speedKmh)"
              fill="var(--color-speedKmh)"
              fillOpacity={0.2}
            />
            <Area
              type="monotone"
              dataKey="ttcSec"
              stroke="var(--color-ttcSec)"
              fill="var(--color-ttcSec)"
              fillOpacity={0.2}
            />
          </AreaChart>
        </ChartContainer>
      </div>

      <div className="min-w-0 overflow-hidden rounded-xl border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Sensor &amp; Pipeline Health</h3>
          <span className="font-mono text-[11px] text-muted-foreground">
            Confidence %
          </span>
        </div>
        <ChartContainer config={sensorConfig} className="min-h-[200px] w-full">
          <BarChart accessibilityLayer data={SENSOR_HEALTH}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="sensor"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              domain={[0, 100]}
              tickLine={false}
              axisLine={false}
              width={30}
              tick={{ fontSize: 11 }}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="confidence" fill="var(--color-confidence)" radius={4} />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}
