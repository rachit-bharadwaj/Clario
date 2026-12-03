'use client';

import { SyncedMediaPlayer } from './SyncedMediaPlayer';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { runService, type TestRunDetail } from '@/features/runs';
import {
  investigationService,
  type RunAnnotation,
  type RunEvent,
  type SignalDefinition,
  type SignalWindow,
} from '../services/investigationService';

export function InvestigationWorkspace({ runId }: { runId: string }) {
  const [run, setRun] = useState<TestRunDetail | null>(null);
  const [signals, setSignals] = useState<SignalDefinition[]>([]);
  const [selectedSignal, setSelectedSignal] = useState<string | null>(null);
  const [signalWindow, setSignalWindow] = useState<SignalWindow | null>(null);
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [annotations, setAnnotations] = useState<RunAnnotation[]>([]);
  const [noteText, setNoteText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      runService.getOne(runId),
      investigationService.listSignals(runId),
      investigationService.listEvents(runId),
      investigationService.listAnnotations(runId),
    ])
      .then(([runData, sigs, evs, notes]) => {
        setRun(runData);
        setSignals(sigs);
        setEvents(evs);
        setAnnotations(notes);
        if (sigs.length > 0) {
          setSelectedSignal(sigs[0].signalKey);
        }
      })
      .catch((err) => setError(err?.message || 'Failed to load workspace'))
      .finally(() => setIsLoading(false));
  }, [runId]);

  useEffect(() => {
    if (!selectedSignal) return;
    const def = signals.find((s) => s.signalKey === selectedSignal);
    const start = def?.startTime ?? 0;
    const end = def?.endTime ?? 60;
    investigationService
      .getSignalWindow(runId, selectedSignal, start, end)
      .then(setSignalWindow)
      .catch(() => setSignalWindow(null));
  }, [runId, selectedSignal, signals]);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    const created = await investigationService.createAnnotation(runId, {
      text: noteText.trim(),
    });
    setAnnotations((prev) => [created, ...prev]);
    setNoteText('');
  }

  async function handleExport() {
    const report = await investigationService.exportReport(runId);
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clario-report-${run?.runId ?? runId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-lg" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 w-full rounded-lg lg:col-span-2" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      </div>
    );
  }
  if (error || !run) {
    return (
      <p className="text-sm text-destructive">
        {error ?? 'Run not found'}
      </p>
    );
  }

  const isSynced =
    run.timeAlignment === 'verified' || run.timeAlignment === 'offset_applied';

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{run.runId}</p>
          <h1 className="font-heading text-xl font-bold">
            Investigation Workspace
          </h1>
          <p className="text-xs text-muted-foreground">
            {run.environment} • {run.softwareBuild ?? 'no build'} • Outcome:{' '}
            <span className="font-medium text-foreground">
              {run.sourceOutcome}
            </span>
          </p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          Export Traceable Report
        </Button>
      </header>

      <SyncedMediaPlayer
        events={events}
        timeAlignment={run.timeAlignment}
      />

      {!isSynced && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
          Time alignment is <strong>{run.timeAlignment}</strong>. Video and
          signal timelines are kept independent to prevent misleading
          synchronization.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border bg-card p-4">
            <h2 className="font-heading text-sm font-semibold">
              Signal Selector & Window
            </h2>
            {signals.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No signal segments available for this run.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {signals.map((sig) => (
                    <Button
                      key={sig.signalKey}
                      size="sm"
                      variant={
                        selectedSignal === sig.signalKey ? 'default' : 'outline'
                      }
                      onClick={() => setSelectedSignal(sig.signalKey)}
                    >
                      {sig.signalKey} {sig.unit ? `(${sig.unit})` : ''}
                    </Button>
                  ))}
                </div>
                {signalWindow && (
                  <div className="rounded bg-muted/40 p-3 text-xs">
                    <p>
                      Returned {signalWindow.returnedCount} of{' '}
                      {signalWindow.rawSampleCount} samples (
                      {signalWindow.downsamplingMethod})
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="rounded-lg border bg-card p-4">
            <h2 className="font-heading text-sm font-semibold">
              Event Timeline ({events.length})
            </h2>
            {events.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No events recorded.
              </p>
            ) : (
              <ul className="mt-3 divide-y text-sm">
                {events.map((ev) => (
                  <li key={ev._id} className="flex justify-between py-2">
                    <span>
                      <span className="font-mono text-xs text-muted-foreground">
                        [{(ev.normalizedTimestamp ?? ev.sourceTimestamp).toFixed(2)}s]
                      </span>{' '}
                      {ev.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {ev.type} • {ev.severity}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-heading text-sm font-semibold">
            Annotations ({annotations.length})
          </h2>
          <form onSubmit={handleAddNote} className="mt-3 space-y-2">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Record investigation finding..."
              rows={3}
              className="w-full rounded-md border bg-background p-2 text-sm"
            />
            <Button type="submit" size="sm" className="w-full">
              Add Annotation
            </Button>
          </form>

          <ul className="mt-4 divide-y text-sm">
            {annotations.map((a) => (
              <li key={a.id} className="py-2">
                <p>{a.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(a.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
