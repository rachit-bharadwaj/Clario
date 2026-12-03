'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { RunEvent } from '../services/investigationService';

interface SyncedMediaPlayerProps {
  events: RunEvent[];
  timeAlignment: string;
}

const DEMO_DURATION = 60;

function severityDot(severity: string) {
  if (severity === 'critical' || severity === 'error') return 'bg-rose-500';
  if (severity === 'warning') return 'bg-amber-400';
  return 'bg-sky-400';
}

export function SyncedMediaPlayer({
  events,
  timeAlignment,
}: SyncedMediaPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<0.5 | 1 | 2>(1);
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
      setCurrentTime((t) =>
        t + 0.2 * playbackRate >= DEMO_DURATION
          ? 0
          : +(t + 0.2 * playbackRate).toFixed(1),
      );
    }, 200);
    return () => window.clearInterval(id);
  }, [isPlaying, playbackRate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const horizonY = h * 0.34;

    // Sky-to-asphalt gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#050814');
    bg.addColorStop(0.34, '#0f172a');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Horizon glow
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    // Radar FOV cone
    ctx.fillStyle = 'rgba(14, 165, 233, 0.09)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.16, horizonY);
    ctx.lineTo(w * 0.84, horizonY);
    ctx.closePath();
    ctx.fill();

    // Road lanes (Camera spline overlay)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h);
    ctx.lineTo(w * 0.43, horizonY);
    ctx.moveTo(w * 0.78, h);
    ctx.lineTo(w * 0.57, horizonY);
    ctx.stroke();

    // Animated dashed center line
    ctx.save();
    ctx.setLineDash([12, 12]);
    ctx.lineDashOffset = -(currentTime * 28) % 24;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h);
    ctx.lineTo(w * 0.5, horizonY);
    ctx.stroke();
    ctx.restore();

    // Tracked Radar + Camera fusion target
    const dist = 24 + Math.cos(currentTime * 0.6) * 5;
    const ttc = +(dist / 14.5).toFixed(1);
    const targetX = w * 0.36 + Math.sin(currentTime * 0.35) * 48;
    const targetY = h * 0.48;

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(targetX - 28, targetY - 18, 56, 36);

    // Corner reticles
    ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
    ctx.fillRect(targetX - 28, targetY - 18, 56, 36);

    ctx.fillStyle = '#4ade80';
    ctx.font = '600 11px monospace';
    ctx.fillText(`ID#04 • ${dist.toFixed(1)}m • TTC ${ttc}s`, targetX - 48, targetY - 24);

    // Ego vehicle reference at bottom
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w * 0.5 - 26, h - 22, 52, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('EGO', w * 0.5 - 10, h - 9);

    // Top telemetry HUD bar
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, 0, w, 30);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 11px monospace';
    const speed = (82 + Math.sin(currentTime * 0.4) * 3).toFixed(0);
    ctx.fillText(
      `CAM+RADAR FUSION  |  EGO ${speed} km/h  |  t=${currentTime.toFixed(1)}s / ${DEMO_DURATION}s`,
      14,
      19,
    );
  }, [currentTime]);

  return (
    <section className="space-y-4 rounded-xl border border-border/80 bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <h2 className="font-heading text-base font-semibold tracking-tight">
              Synced Video &amp; Event/Log Workbench
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Click any ADAS event to jump the camera/radar fusion playback to that exact timestamp (timebase: {timeAlignment}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentTime((t) => Math.max(0, +(t - 1).toFixed(1)))}
          >
            -1s
          </Button>
          <Button
            size="sm"
            variant={isPlaying ? 'secondary' : 'default'}
            onClick={() => setIsPlaying((p) => !p)}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setCurrentTime((t) => Math.min(DEMO_DURATION, +(t + 1).toFixed(1)))
            }
          >
            +1s
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="font-mono text-xs"
            onClick={() =>
              setPlaybackRate((r) => (r === 1 ? 2 : r === 2 ? 0.5 : 1))
            }
          >
            {playbackRate}x
          </Button>
          <span className="rounded bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
            {currentTime.toFixed(1)}s / {DEMO_DURATION}s
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-2.5 lg:col-span-3">
          <canvas
            ref={canvasRef}
            width={680}
            height={300}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 shadow-inner"
          />
          <div className="relative pt-1">
            <input
              type="range"
              min={0}
              max={DEMO_DURATION}
              step={0.2}
              value={currentTime}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              className="w-full cursor-pointer accent-primary"
              aria-label="Timeline scrubber"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
              <span>0.0s</span>
              <span>{(DEMO_DURATION / 2).toFixed(1)}s</span>
              <span>{DEMO_DURATION.toFixed(1)}s</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 lg:col-span-2">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <span>Event &amp; Log Timeline</span>
            <span className="font-mono text-[11px]">{timelineEvents.length} events</span>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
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
                  className={`w-full rounded-lg border p-3 text-left transition-all ${
                    isActive
                      ? 'border-primary bg-primary/10 shadow-sm'
                      : 'border-border/70 hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${severityDot(ev.severity)}`}
                      />
                      <span className="font-mono text-xs font-semibold">
                        {ev.label}
                      </span>
                    </div>
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      @{ev.timeSec}s
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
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
