'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';

export function UserMenu() {
  const router = useRouter();
  const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();

  useEffect(() => {
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('clario_token')
        : null;
    if (token && !user) {
      authService
        .getMe()
        .then((me) => setAuth(me, token))
        .catch(() => clearAuth());
    }
  }, [user, setAuth, clearAuth]);

  async function handleSignOut() {
    try {
      await authService.logout();
    } finally {
      clearAuth();
      router.push('/login');
    }
  }

  if (!isAuthenticated || !user) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push('/login')}
      >
        Sign In
      </Button>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2.5">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-8 w-8 rounded-full border object-cover"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border bg-muted text-xs font-medium">
            {initials}
          </div>
        )}
        <div className="hidden text-left sm:block">
          <p className="text-xs font-medium leading-none">{user.name}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {user.email}
          </p>
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={handleSignOut}>
        Sign Out
      </Button>
    </div>
  );
}
