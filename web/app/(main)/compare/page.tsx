import { CompareView } from '@/features/compare/components/CompareView';

export default function ComparePage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Compare Builds</h1>
        <p className="text-sm text-muted-foreground">
          Compare software builds with explicit population and environment
          compatibility checks.
        </p>
      </div>
      <CompareView />
    </main>
  );
}
