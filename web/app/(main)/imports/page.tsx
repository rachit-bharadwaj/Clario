import { ImportManager } from '@/features/imports/components/ImportManager';

export default function ImportsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Imports</h1>
        <p className="text-sm text-muted-foreground">
          Upload versioned ADAS validation package manifests and monitor
          ingestion jobs.
        </p>
      </div>
      <ImportManager />
    </main>
  );
}
