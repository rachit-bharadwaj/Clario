'use client';

import Link from 'next/link';
import type { Campaign } from '../types/campaign.types';

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  return (
    <Link
      href={`/runs?campaignId=${campaign.id}`}
      className="block rounded-lg border bg-card p-5 transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-mono text-muted-foreground">
            {campaign.externalId}
          </p>
          <h3 className="mt-1 font-heading text-lg font-semibold">
            {campaign.name}
          </h3>
        </div>
        {campaign.platform && (
          <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium">
            {campaign.platform}
          </span>
        )}
      </div>
      {campaign.description && (
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {campaign.description}
        </p>
      )}
      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
        <span>Source: {campaign.sourceSystem ?? 'unknown'}</span>
        <span>Created: {new Date(campaign.createdAt).toLocaleDateString()}</span>
      </div>
    </Link>
  );
}
