import { Suspense } from 'react';
import { RunExplorer } from '@/features/runs';

async function RunsContent({
  searchParams,
}: {
  searchParams: Promise<{ campaignId?: string }>;
}) {
  const { campaignId } = await searchParams;
  return <RunExplorer campaignId={campaignId} />;
}

export default function RunsPage({
  searchParams,
}: {
  searchParams: Promise<{ campaignId?: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Test Run Explorer</h1>
        <p className="text-sm text-muted-foreground">
          Search and filter ADAS test executions across environments and builds.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
        <RunsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
