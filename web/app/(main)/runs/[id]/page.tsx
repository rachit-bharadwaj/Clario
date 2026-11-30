import { Suspense } from 'react';
import { RunDetail } from '@/features/runs';

async function RunDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RunDetail id={id} />;
}

export default function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl p-6">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
        <RunDetailContent params={params} />
      </Suspense>
    </main>
  );
}
