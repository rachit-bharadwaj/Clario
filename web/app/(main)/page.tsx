import Link from 'next/link';
import { Button } from '@/components/ui/button';

const workflowSteps = [
  {
    step: '01',
    title: 'Overview',
    detail: 'Spot campaign trends, outcome shifts, and coverage gaps.',
  },
  {
    step: '02',
    title: 'Explore',
    detail: 'Filter executions by feature, build, scenario, and environment.',
  },
  {
    step: '03',
    title: 'Investigate',
    detail: 'Inspect signals, events, and video on a verified timeline.',
  },
  {
    step: '04',
    title: 'Act',
    detail: 'Record evidence-backed annotations and export traceable reports.',
  },
];

const capabilities = [
  {
    title: 'Campaign & Feature Overview',
    description:
      'Source-backed summaries with explicit numerators, denominators, and calculation provenance—never hard-coded KPIs.',
    href: '/campaigns',
    cta: 'View Campaigns',
  },
  {
    title: 'Test-Run Explorer',
    description:
      'Server-side search and filtering across HIL, SIL, proving-ground, and real-world executions.',
    href: '/runs',
    cta: 'Explore Runs',
  },
  {
    title: 'Synchronized Investigation',
    description:
      'Bounded signal windows, event timelines, and annotations—with strict time-alignment guards.',
    href: '/runs',
    cta: 'Open Workspace',
  },
  {
    title: 'Build & Campaign Comparison',
    description:
      'Compare software builds side-by-side with automatic population and environment compatibility checks.',
    href: '/compare',
    cta: 'Compare Builds',
  },
  {
    title: 'Data-Chain Observability',
    description:
      'Track ingestion and processing stage health separately from ADAS functional test outcomes.',
    href: '/data-chain',
    cta: 'Inspect Data Chain',
  },
  {
    title: 'Governance & RBAC',
    description:
      'OAuth 2.0 access control, immutable original artifacts, and full audit logging for every action.',
    href: '/admin',
    cta: 'Administration',
  },
];

const principles = [
  {
    title: 'Source Result is Authoritative',
    text: 'Imported pass, fail, blocked, and inconclusive verdicts are preserved verbatim.',
  },
  {
    title: 'No Silent Data Repair',
    text: 'Missing channels, checksum mismatches, and timebase gaps are surfaced visibly.',
  },
  {
    title: 'Verified Time Alignment Only',
    text: 'Synchronized cursors activate only when explicit timebase metadata is validated.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-muted/40 to-background">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              ADAS Validation Workbench • BSM • CWA • LDP • CMSR
            </span>
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              From programme-level trends to{' '}
              <span className="text-primary">evidence-backed</span> ADAS
              investigation.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Clario connects ADAS test-run metadata, source-evaluated metrics,
              event timelines, and signal traces into one traceable engineering
              workspace across Real-World, HIL, SIL, and Proving-Ground
              campaigns.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/campaigns">
                <Button size="lg">Explore Campaigns</Button>
              </Link>
              <Link href="/runs">
                <Button size="lg" variant="outline">
                  Open Run Explorer
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="border-b bg-card/40">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((w) => (
              <div key={w.step} className="space-y-1.5">
                <span className="font-mono text-xs font-semibold text-primary">
                  STEP {w.step}
                </span>
                <h2 className="font-heading text-lg font-semibold">
                  {w.title}
                </h2>
                <p className="text-sm text-muted-foreground">{w.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 max-w-2xl space-y-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Core Capabilities
          </h2>
          <p className="text-sm text-muted-foreground">
            Built as an analysis and evidence-consumption layer that complements
            ADTF, CANoe, and existing validation toolchains.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => (
            <div
              key={cap.title}
              className="flex flex-col justify-between rounded-xl border bg-card p-6 transition-colors hover:border-primary/40"
            >
              <div className="space-y-2">
                <h3 className="font-heading text-lg font-semibold">
                  {cap.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {cap.description}
                </p>
              </div>
              <div className="pt-5">
                <Link
                  href={cap.href}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  {cap.cta} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Principles */}
      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="font-heading text-xl font-bold">
            Engineering & Data-Integrity Principles
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {principles.map((p) => (
              <div key={p.title} className="rounded-lg border bg-card p-5">
                <h3 className="font-heading text-sm font-semibold">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-muted-foreground">
          <span>Clario — ADAS Validation Workbench</span>
          <span>
            Independent engineering analytics & evidence workspace
          </span>
        </div>
      </footer>
    </div>
  );
}
