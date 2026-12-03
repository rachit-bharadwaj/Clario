import { UserMenu } from "@/features/auth";
import { icons } from "@/public/icons";
import Image from "next/image";
import Link from "next/link";

const navItems = [
  { href: "/campaigns", label: "Campaigns" },
  { href: "/runs", label: "Test Runs" },
  { href: "/coverage", label: "Coverage" },
  { href: "/compare", label: "Compare" },
  { href: "/data-chain", label: "Data Chain" },
  { href: "/imports", label: "Imports" },
  { href: "/admin", label: "Admin" },
];

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2 font-heading text-lg font-bold"
            >
              <Image
                src={icons.clarioLogo}
                alt="Clario"
                width={26}
                height={26}
              />
              Clario
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <UserMenu />
        </div>
      </header>
      <div className="relative h-0.5 w-full overflow-hidden bg-border/60">
        <div className="animate-clario-sweep h-full w-1/4 bg-gradient-to-r from-transparent via-primary to-transparent" />
      </div>
      {children}
    </div>
  );
}
