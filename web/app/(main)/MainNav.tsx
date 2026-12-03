'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  { href: '/campaigns', label: 'Campaigns' },
  { href: '/runs', label: 'Test Runs' },
  { href: '/coverage', label: 'Coverage' },
  { href: '/compare', label: 'Compare' },
  { href: '/data-chain', label: 'Data Chain' },
  { href: '/imports', label: 'Imports' },
  { href: '/admin', label: 'Admin' },
];

export function MainNav({ mode = 'all' }: { mode?: 'desktop' | 'mobile' | 'all' }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {(mode === 'desktop' || mode === 'all') && (
        <nav className="hidden items-center gap-2 text-sm md:flex">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                isActive
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      )}

      {(mode === 'mobile' || mode === 'all') && (
      <div className="relative md:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="inline-flex items-center justify-center rounded-md border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current" fill="none" strokeWidth="2">
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {open && (
          <nav className="absolute right-0 top-10 z-50 flex w-48 flex-col gap-1 rounded-lg border bg-card p-2 text-sm shadow-lg">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-3 py-2 transition-colors ${
                    isActive
                      ? 'bg-primary/10 font-medium text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
      )}
    </>
  );
}
