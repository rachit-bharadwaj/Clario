import { Suspense } from 'react';
import { InvestigationWorkspace } from '@/features/investigation';

async function InvestigateContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InvestigationWorkspace runId={id} />;
}

export default function InvestigatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl p-6">
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Loading workspace...</p>
        }
      >
        <InvestigateContent params={params} />
      </Suspense>
    </main>
  );
}
