'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/campaigns', label: 'Campaigns' },
  { href: '/runs', label: 'Test Runs' },
  { href: '/coverage', label: 'Coverage' },
  { href: '/compare', label: 'Compare' },
  { href: '/data-chain', label: 'Data Chain' },
  { href: '/imports', label: 'Imports' },
  { href: '/admin', label: 'Admin' },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm">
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
  );
}
