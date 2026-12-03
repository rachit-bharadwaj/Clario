'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { RunEvent } from '../services/investigationService';

interface SyncedMediaPlayerProps {
  events: RunEvent[];
  timeAlignment: string;
}

const DEMO_DURATION = 60;

export function SyncedMediaPlayer({
  events,
  timeAlignment,
}: SyncedMediaPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const timelineEvents = useMemo(() => {
    if (events.length > 0) {
      return events.map((ev, idx) => ({
        id: ev._id,
        timeSec: Math.min(DEMO_DURATION - 2, Math.max(2, (idx + 1) * 12)),
        label: ev.label || ev.type,
        severity: ev.severity ?? 'info',
        detail: `${ev.type} @ ${ev.normalizedTimestamp ?? ev.sourceTimestamp}s`,
      }));
    }
    return [
      {
        id: 'demo-bsm',
        timeSec: 8,
        label: 'BSM_FALSE_POSITIVE',
        severity: 'warning',
        detail: 'Radar ghost target in adjacent left lane (ego 82 km/h)',
      },
      {
        id: 'demo-ldp',
        timeSec: 21,
        label: 'LDP_LANE_INTERVENTION',
        severity: 'info',
        detail: 'Camera lane-keeping torque applied (right boundary)',
      },
      {
        id: 'demo-cwa',
        timeSec: 36,
        label: 'CWA_PEDESTRIAN_ALERT',
        severity: 'critical',
        detail: 'Crosswalk pedestrian detected by Camera + Radar fusion',
      },
      {
        id: 'demo-cmsr',
        timeSec: 49,
        label: 'CMSR_REAR_WARNING',
        severity: 'warning',
        detail: 'Rear closing vehicle TTC < 1.8s',
      },
    ];
  }, [events]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setCurrentTime((t) => (t + 0.2 >= DEMO_DURATION ? 0 : +(t + 0.2).toFixed(1)));
    }, 200);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, w, h);

    // Road lanes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h);
    ctx.lineTo(w * 0.43, h * 0.35);
    ctx.moveTo(w * 0.75, h);
    ctx.lineTo(w * 0.57, h * 0.35);
    ctx.stroke();

    // Dashed center line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.5, h * 0.35);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving radar target box
    const targetX = w * 0.36 + Math.sin(currentTime * 0.35) * 45;
    const targetY = h * 0.48;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(targetX - 24, targetY - 16, 48, 32);
    ctx.fillStyle = '#22c55e';
    ctx.font = '11px monospace';
    ctx.fillText(`RADAR OBJ ${(24 + Math.cos(currentTime) * 4).toFixed(1)}m`, targetX - 36, targetY - 22);

    // HUD timestamp
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px monospace';
    ctx.fillText(`ADAS CAM+RADAR • t=${currentTime.toFixed(1)}s / ${DEMO_DURATION}s`, 14, 22);
  }, [currentTime]);

  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-base font-semibold">
            Synced Video &amp; Event Log Viewer
          </h2>
          <p className="text-xs text-muted-foreground">
            Click any ADAS event to jump the camera/radar playback to that exact timestamp (timebase: {timeAlignment}).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsPlaying((p) => !p)}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
          <span className="font-mono text-xs text-muted-foreground">
            {currentTime.toFixed(1)}s / {DEMO_DURATION}s
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-2 lg:col-span-3">
          <canvas
            ref={canvasRef}
            width={640}
            height={280}
            className="w-full rounded-lg border bg-slate-950"
          />
          <input
            type="range"
            min={0}
            max={DEMO_DURATION}
            step={0.2}
            value={currentTime}
            onChange={(e) => setCurrentTime(Number(e.target.value))}
            className="w-full accent-primary"
            aria-label="Timeline scrubber"
          />
        </div>

        <div className="space-y-2 lg:col-span-2">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Event &amp; Log Timeline
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {timelineEvents.map((ev) => {
              const isActive = Math.abs(currentTime - ev.timeSec) <= 2.5;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setCurrentTime(ev.timeSec);
                    setIsPlaying(false);
                  }}
                  className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                    isActive
                      ? 'border-primary bg-primary/10'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold">
                      {ev.label}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      @{ev.timeSec}s
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ev.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
