import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from '@/shared/components/ScrollReveal';

const workflow = [
  {
    num: "01",
    title: "Overview",
    desc: "Campaign & feature outcome trends with explicit denominators.",
  },
  {
    num: "02",
    title: "Explore",
    desc: "Filter test runs by ADAS function, build, scenario, and environment.",
  },
  {
    num: "03",
    title: "Investigate",
    desc: "Inspect bounded signal windows and events on a verified timeline.",
  },
  {
    num: "04",
    title: "Act",
    desc: "Record evidence-backed annotations and export traceable reports.",
  },
];

const modules = [
  {
    tag: "DISCOVERY",
    title: "Campaigns & Feature Analytics",
    desc: "Source-evaluated pass/fail/inconclusive summaries with numerator, denominator, and calculation provenance.",
    href: "/campaigns",
    cta: "Open Campaigns",
  },
  {
    tag: "EXECUTIONS",
    title: "Test-Run Explorer",
    desc: "Server-side search and filtering across Real-World, HIL, SIL, and Proving-Ground runs.",
    href: "/runs",
    cta: "Explore Runs",
  },
  {
    tag: "COMPARISON",
    title: "Build & Environment Compare",
    desc: "Side-by-side build comparisons with automatic population and environment compatibility checks.",
    href: "/compare",
    cta: "Compare Builds",
  },
  {
    tag: "OBSERVABILITY",
    title: "Data-Chain Health",
    desc: "Monitor ingestion and processing stage status independently from ADAS functional verdicts.",
    href: "/data-chain",
    cta: "View Data Chain",
  },
  {
    tag: "GOVERNANCE",
    title: "RBAC & Audit Trail",
    desc: "OAuth 2.0 role enforcement, immutable original artifacts, and full action audit logging.",
    href: "/admin",
    cta: "Administration",
  },
];

const guarantees = [
  {
    title: "Source Result is Authoritative",
    body: "Imported verdicts from ADTF, CANoe, or evaluation pipelines are preserved verbatim—never overwritten.",
  },
  {
    title: "No Silent Data Repair",
    body: "Missing channels, checksum mismatches, and timebase gaps are surfaced visibly.",
  },
  {
    title: "Verified Time Alignment Only",
    body: "Synchronized playback activates only when explicit timebase metadata is validated.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Studio Hero */}
      <section className="relative overflow-hidden border-b bg-neutral-950 text-neutral-50">
        <div className="absolute inset-y-0 right-0 w-full lg:w-[68%]">
          <Image
            src="/images/adas-workbench-hero.jpg"
            alt="ADAS test vehicle with lidar, radar sensor arcs, and telemetry"
            fill
            className="object-cover object-right opacity-90"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/60 via-transparent to-neutral-950/30" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-24 lg:grid-cols-12 lg:py-32">
          <div className="z-10 space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900/90 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-neutral-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              ADAS Validation Workbench • BSM • CWA • LDP • CMSR
            </div>

            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Traceable ADAS validation, from{' '}
              <span className="text-primary">campaign</span> to{' '}
              <span className="text-primary">signal</span>.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-neutral-300">
              Clario unifies test-run metadata, source-evaluated metrics, event
              timelines, and signal traces into one disciplined engineering
              workspace across Real-World, HIL, SIL, and Proving-Ground testing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/campaigns">
                <Button size="lg">Explore Campaigns →</Button>
              </Link>
              <Link href="/runs">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-neutral-700 bg-neutral-950/60 text-neutral-100 backdrop-blur-md hover:bg-neutral-900 hover:text-white"
                >
                  Open Run Explorer
                </Button>
              </Link>
            </div>
          </div>

          <div className="hidden lg:col-span-6 lg:flex lg:flex-col lg:items-end lg:justify-between lg:gap-24">
            <div className="w-64 rounded-xl border border-white/15 bg-neutral-950/70 p-3.5 text-xs backdrop-blur-md">
              <div className="flex items-center justify-between text-neutral-300">
                <span className="font-mono text-[11px] font-semibold">
                  RUN CONTEXT
                </span>
                <span className="text-emerald-400">● Verified</span>
              </div>
              <div className="mt-2 space-y-1 font-mono text-[11px] text-neutral-400">
                <div className="flex justify-between">
                  <span>Environment</span>
                  <span className="text-neutral-200">Proving Ground</span>
                </div>
                <div className="flex justify-between">
                  <span>Sensors</span>
                  <span className="text-neutral-200">Radar + Camera</span>
                </div>
              </div>
            </div>

            <div className="w-72 rounded-xl border border-white/15 bg-neutral-950/70 p-3.5 text-xs backdrop-blur-md">
              <div className="flex items-center justify-between font-mono text-[11px] text-neutral-300">
                <span>SIGNAL & EVENT SYNC</span>
                <span className="text-primary">t = 14.20s</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
                <div className="h-full w-2/3 rounded-full bg-primary" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Workflow Bar */}
      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {workflow.map((step, idx) => (
            <ScrollReveal key={step.num} delayMs={idx * 90}>
              <div className="space-y-1.5 px-6 py-8">
                <span className="font-mono text-xs font-semibold text-primary">
                  {step.num}
                </span>
                <h2 className="font-heading text-base font-semibold">
                  {step.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Platform Modules */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <ScrollReveal>
          <div className="mb-10 flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-primary">
                Platform Architecture
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Built for validation engineers
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              An analysis and evidence-consumption layer that complements ADTF,
              CANoe, and existing validation toolchains.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m, idx) => (
            <ScrollReveal key={m.title} delayMs={idx * 80}>
              <Link
                href={m.href}
                className="group flex h-full flex-col justify-between rounded-xl border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground">
                    {m.tag}
                  </span>
                  <h3 className="font-heading text-lg font-semibold group-hover:text-primary">
                    {m.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {m.desc}
                  </p>
                </div>
                <span className="pt-5 text-xs font-semibold text-primary">
                  {m.cta} →
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Data Integrity Guarantees */}
      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <ScrollReveal>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Data-Integrity Guarantees
            </p>
          </ScrollReveal>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {guarantees.map((g, idx) => (
              <ScrollReveal key={g.title} delayMs={idx * 100}>
                <div className="h-full rounded-lg border bg-card p-5">
                  <h3 className="font-heading text-sm font-semibold">
                    {g.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {g.body}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-muted-foreground">
          <span className="font-heading font-semibold text-foreground">
            Clario
          </span>
          <span>
            ADAS Validation Workbench • Independent Engineering Platform
          </span>
        </div>
      </footer>
    </div>
  );
}
