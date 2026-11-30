'use client';

import { Button } from '@/components/ui/button';
import { authService } from '../services/authService';

export function LoginCard() {
  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
      <div className="mb-6 space-y-2 text-center">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Clario
        </h1>
        <p className="text-sm text-muted-foreground">
          ADAS Validation Workbench — Sign in with your workspace account
        </p>
      </div>

      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            window.location.href = authService.getGoogleLoginUrl();
          }}
        >
          Continue with Google
        </Button>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            window.location.href = authService.getGithubLoginUrl();
          }}
        >
          Continue with GitHub
        </Button>
      </div>
    </div>
  );
}
