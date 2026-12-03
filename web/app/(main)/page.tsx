import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/shared/components/ScrollReveal";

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
    desc: "Filter Real-World, HIL, SIL, and Proving-Ground runs by ADAS feature (BSM, CWA, LDP, CMSR) and sensor modality.",
    href: "/runs",
    cta: "Explore Runs",
  },
  {
    tag: "INVESTIGATION",
    title: "3D & Sensor Workbench",
    desc: "Synced Front Camera + BEV Radar + interactive 3D Three.js scene locked to the ADAS Event & Log Timeline.",
    href: "/runs",
    cta: "Inspect Runs",
  },
  {
    tag: "COVERAGE",
    title: "Validation Coverage Matrix",
    desc: "Feature × Environment matrix (BSM, CWA, LDP, CMSR across HIL, SIL, Proving Ground, Real-World).",
    href: "/coverage",
    cta: "Open Coverage",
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

const BENTO_IMAGES: Record<string, string> = {
  DISCOVERY: "/bento/discovery.jpg",
  EXECUTIONS: "/bento/executions.jpg",
  INVESTIGATION: "/bento/investigation.jpg",
  COVERAGE: "/bento/coverage.jpg",
  COMPARISON: "/bento/comparison.jpg",
  OBSERVABILITY: "/bento/observability.jpg",
  GOVERNANCE: "/bento/governance.jpg",
};

function ModuleGraphic({ tag }: { tag: string }) {
  const src = BENTO_IMAGES[tag] ?? "/bento/discovery.jpg";
  return (
    <div className="pointer-events-none mt-4 overflow-hidden">
      <img
        src={src}
        alt={tag}
        loading="lazy"
        className={`w-full object-cover mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_100%)] dark:mix-blend-normal ${
          tag === "INVESTIGATION" ? "h-80" : tag === "GOVERNANCE" ? "h-28" : "h-32"
        }`}
      />
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-muted/30 to-background">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
          <div className="relative z-10 max-w-lg space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              ADAS Validation Workbench • BSM • CWA • LDP • CMSR
            </div>

            <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Traceable ADAS validation, from{" "}
              <span className="text-primary">campaign</span> to{" "}
              <span className="text-primary">signal</span>.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Clario unifies test-run metadata, source-evaluated metrics, event
              timelines, and signal traces into one disciplined engineering
              workspace across Real-World, HIL, SIL, and Proving-Ground testing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/campaigns">
                <Button size="lg">Explore Campaigns →</Button>
              </Link>
              <Link href="/runs">
                <Button size="lg" variant="outline">
                  Open Run Explorer
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="relative h-72 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[58%] [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_100%)]">
          <Image
            src="/images/adas-workbench-light.jpg"
            alt="ADAS test vehicle with lidar, radar sensor arcs, and telemetry"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background to-transparent" />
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
          {modules.map((m, idx) => {
            const bentoClass =
              idx === 0
                ? "lg:col-span-2"
                : idx === 2
                  ? "lg:row-span-2"
                  : idx === 3
                    ? "lg:col-span-2"
                    : idx === 6
                      ? "lg:col-span-3"
                      : "";
            return (
            <ScrollReveal
              key={m.title}
              delayMs={idx * 80}
              className={bentoClass}
            >
              <Link
                href={m.href}
                className={`card-perimeter-beam group relative flex h-full overflow-hidden rounded-xl border bg-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                  m.tag === "GOVERNANCE"
                    ? "flex-col justify-between gap-6 md:flex-row md:items-center"
                    : "flex-col justify-between"
                }`}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-200 group-hover:opacity-0" />
                <div className={m.tag === "GOVERNANCE" ? "flex flex-1 flex-col justify-between space-y-2.5" : "space-y-2.5"}>
                  <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground">
                    {m.tag}
                  </span>
                  <h3 className="font-heading text-lg font-semibold group-hover:text-primary">
                    {m.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {m.desc}
                  </p>
                  {m.tag === "GOVERNANCE" ? (
                    <span className="pt-3 text-xs font-semibold text-primary">
                      {m.cta} →
                    </span>
                  ) : (
                    <ModuleGraphic tag={m.tag} />
                  )}
                </div>
                {m.tag === "GOVERNANCE" ? (
                  <div className="md:w-1/2">
                    <ModuleGraphic tag={m.tag} />
                  </div>
                ) : (
                  <span className="pt-5 text-xs font-semibold text-primary">
                    {m.cta} →
                  </span>
                )}
              </Link>
            </ScrollReveal>
            );
          })}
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
