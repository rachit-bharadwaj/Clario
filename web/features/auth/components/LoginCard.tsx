'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { brandIcons } from '@/public/icons';
import { authService } from '../services/authService';

export function LoginCard() {
  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
      <div className="mb-8 space-y-2 text-center">
        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          ADAS Validation Workbench
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Clario
        </h1>
        <p className="text-sm text-muted-foreground">
          Sign in with your workspace account to access campaigns, test runs,
          and synchronized evidence.
        </p>
      </div>

      <div className="space-y-3">
        <Button
          variant="outline"
          size="lg"
          className="w-full gap-3"
          onClick={() => {
            window.location.href = authService.getGoogleLoginUrl();
          }}
        >
          <Image
            src={brandIcons.google}
            alt="Google"
            width={18}
            height={18}
          />
          Continue with Google
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="w-full gap-3"
          onClick={() => {
            window.location.href = authService.getGithubLoginUrl();
          }}
        >
          <Image
            src={brandIcons.github}
            alt="GitHub"
            width={18}
            height={18}
          />
          Continue with GitHub
        </Button>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        New accounts are provisioned with <strong>Engineer</strong> access by
        default.
      </p>
    </div>
  );
}
