'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService, useAuthStore } from '@/features/auth';

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      clearAuth();
      router.replace('/login');
      return;
    }

    localStorage.setItem('clario_token', token);
    authService
      .getMe()
      .then((user) => {
        setAuth(user, token);
        router.replace('/');
      })
      .catch(() => {
        clearAuth();
        router.replace('/login');
      });
  }, [searchParams, setAuth, clearAuth, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-muted-foreground">Completing sign-in...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
