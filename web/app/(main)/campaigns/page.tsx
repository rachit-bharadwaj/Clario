import { CampaignList } from '@/features/campaigns';

export default function CampaignsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Campaigns</h1>
        <p className="text-sm text-muted-foreground">
          Browse ADAS validation campaigns and drill down into test runs.
        </p>
      </div>
      <CampaignList />
    </main>
  );
}
