import Link from 'next/link';

const cards = [
  {
    title: 'Campaigns',
    description:
      'Browse validation campaigns, platform scopes, and source-backed outcome summaries.',
    href: '/campaigns',
  },
  {
    title: 'Test Run Explorer',
    description:
      'Search and filter ADAS test executions by feature, environment, build, and outcome.',
    href: '/runs',
  },
  {
    title: 'Compare Builds',
    description:
      'Compare software builds with explicit population and environment compatibility checks.',
    href: '/compare',
  },
  {
    title: 'Data Chain',
    description:
      'Inspect ingestion and processing stage health separately from ADAS functional outcomes.',
    href: '/data-chain',
  },
  {
    title: 'Administration',
    description:
      'Manage workspace roles, inspect audit logs, and review failed import jobs.',
    href: '/admin',
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 p-6">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Clario — ADAS Validation Workbench
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Traceable engineering workspace for validation outcomes, test
          evidence, synchronized investigation, and data-chain observability.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="block rounded-lg border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <h2 className="font-heading text-lg font-semibold">{card.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {card.description}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
