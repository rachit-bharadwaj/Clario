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
    const camW = Math.floor(w * 0.66);
    const bevX = camW;
    const bevW = w - camW;
    const horizonY = h * 0.32;

    // 1. LEFT: FRONT CAMERA + FUSION OVERLAY
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040711');
    bg.addColorStop(0.32, '#0c162d');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, camW, h);

    // Distance rings on road (60m, 40m, 20m)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    [0.44, 0.6, 0.78].forEach((ry) => {
      ctx.beginPath();
      ctx.moveTo(0, h * ry);
      ctx.lineTo(camW, h * ry);
      ctx.stroke();
    });

    // Ego-path corridor (translucent green/cyan)
    ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
    ctx.beginPath();
    ctx.moveTo(camW * 0.34, h);
    ctx.lineTo(camW * 0.45, horizonY + 12);
    ctx.lineTo(camW * 0.55, horizonY + 12);
    ctx.lineTo(camW * 0.66, h);
    ctx.closePath();
    ctx.fill();

    // Lane boundaries
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(camW * 0.18, h);
    ctx.lineTo(camW * 0.42, horizonY);
    ctx.moveTo(camW * 0.82, h);
    ctx.lineTo(camW * 0.58, horizonY);
    ctx.stroke();

    // Animated dashed center line
    ctx.save();
    ctx.setLineDash([12, 12]);
    ctx.lineDashOffset = -(currentTime * 30) % 24;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(camW * 0.5, h);
    ctx.lineTo(camW * 0.5, horizonY);
    ctx.stroke();
    ctx.restore();

    // 3D-style Realistic Lead Car + Corner Reticle
    const dist = 24 + Math.cos(currentTime * 0.6) * 5;
    const ttc = +(dist / 14.5).toFixed(1);
    const vx = camW * 0.38 + Math.sin(currentTime * 0.35) * 34;
    const vy = h * 0.51;
    const vw = 62;
    const vh = 34;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(vx, vy + vh * 0.54, vw * 0.56, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tires
    ctx.fillStyle = '#09090b';
    ctx.fillRect(vx - vw * 0.44, vy + vh * 0.25, 11, 10);
    ctx.fillRect(vx + vw * 0.44 - 11, vy + vh * 0.25, 11, 10);

    // Lower body + bumper
    const bodyGrad = ctx.createLinearGradient(0, vy - vh * 0.3, 0, vy + vh * 0.4);
    bodyGrad.addColorStop(0, '#475569');
    bodyGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(vx - vw / 2, vy - vh * 0.25, vw, vh * 0.65, 6);
    ctx.fill();

    // Cabin / roof
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(vx - vw * 0.38, vy - vh * 0.25);
    ctx.lineTo(vx - vw * 0.26, vy - vh * 0.72);
    ctx.lineTo(vx + vw * 0.26, vy - vh * 0.72);
    ctx.lineTo(vx + vw * 0.38, vy - vh * 0.25);
    ctx.closePath();
    ctx.fill();

    // Rear windshield with subtle sky reflection
    const glassGrad = ctx.createLinearGradient(0, vy - vh * 0.68, 0, vy - vh * 0.28);
    glassGrad.addColorStop(0, '#38bdf8');
    glassGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(vx - vw * 0.3, vy - vh * 0.28);
    ctx.lineTo(vx - vw * 0.22, vy - vh * 0.64);
    ctx.lineTo(vx + vw * 0.22, vy - vh * 0.64);
    ctx.lineTo(vx + vw * 0.3, vy - vh * 0.28);
    ctx.closePath();
    ctx.fill();

    // Side mirrors
    ctx.fillStyle = '#475569';
    ctx.fillRect(vx - vw * 0.56, vy - vh * 0.24, 6, 4);
    ctx.fillRect(vx + vw * 0.5, vy - vh * 0.24, 6, 4);

    // Glowing LED taillights + license plate
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(vx - vw * 0.44, vy - vh * 0.1, 12, 4);
    ctx.fillRect(vx + vw * 0.44 - 12, vy - vh * 0.1, 12, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(vx - 8, vy + 1, 16, 5);

    // Corner-bracketed ADAS detection reticle
    const rx = vx - vw / 2 - 7;
    const ry = vy - vh * 0.78 - 4;
    const rw = vw + 14;
    const rh = vh * 1.32 + 8;
    const cLen = 8;
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, ry + cLen); ctx.lineTo(rx, ry); ctx.lineTo(rx + cLen, ry);
    ctx.moveTo(rx + rw - cLen, ry); ctx.lineTo(rx + rw, ry); ctx.lineTo(rx + rw, ry + cLen);
    ctx.moveTo(rx, ry + rh - cLen); ctx.lineTo(rx, ry + rh); ctx.lineTo(rx + cLen, ry + rh);
    ctx.moveTo(rx + rw - cLen, ry + rh); ctx.lineTo(rx + rw, ry + rh); ctx.lineTo(rx + rw, ry + rh - cLen);
    ctx.stroke();

    ctx.fillStyle = '#4ade80';
    ctx.font = '600 10px monospace';
    ctx.fillText(`VEH #04 • ${dist.toFixed(1)}m • TTC ${ttc}s`, rx - 4, ry - 6);

    // 2. RIGHT: BIRD'S-EYE-VIEW (BEV) RADAR OCCUPANCY GRID
    ctx.fillStyle = '#060b16';
    ctx.fillRect(bevX, 0, bevW, h);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bevX, 0);
    ctx.lineTo(bevX, h);
    ctx.stroke();

    const bevCx = bevX + bevW / 2;
    const bevEgoY = h - 34;

    // Concentric radar range rings
    [55, 110, 165].forEach((r) => {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.arc(bevCx, bevEgoY, r, Math.PI, 2 * Math.PI);
      ctx.stroke();
    });

    // Radar FOV cone in BEV
    ctx.fillStyle = 'rgba(14, 165, 233, 0.08)';
    ctx.beginPath();
    ctx.moveTo(bevCx, bevEgoY);
    ctx.arc(bevCx, bevEgoY, 175, Math.PI * 1.22, Math.PI * 1.78);
    ctx.closePath();
    ctx.fill();

    // BEV Ego car
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bevCx - 8, bevEgoY - 12, 16, 24);

    // BEV Target blip + velocity vector
    const blipX = bevCx - 22 + Math.sin(currentTime * 0.35) * 18;
    const blipY = bevEgoY - dist * 4.2;
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(blipX - 6, blipY - 9, 12, 18);
    ctx.strokeStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(blipX, blipY - 9);
    ctx.lineTo(blipX, blipY - 24);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 10px monospace';
    ctx.fillText('BEV RADAR', bevX + 10, 44);

    // Top telemetry HUD bar
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.fillRect(0, 0, w, 28);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 11px monospace';
    const speed = (82 + Math.sin(currentTime * 0.4) * 3).toFixed(0);
    ctx.fillText(
      `CAM+RADAR FUSION  |  EGO ${speed} km/h  |  t=${currentTime.toFixed(1)}s / ${DEMO_DURATION}s`,
      12,
      18,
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
