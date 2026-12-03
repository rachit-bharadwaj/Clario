import { Suspense } from "react";
import { UserMenu } from "@/features/auth";
import { icons } from "@/public/icons";
import Image from "next/image";
import Link from "next/link";
import { MainNav } from "./MainNav";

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
            <Suspense fallback={null}>
              <MainNav mode="desktop" />
            </Suspense>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/rachit-bharadwaj/Clario"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Repository"
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 fill-current"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span className="hidden md:inline">GitHub</span>
            </a>
            <UserMenu />
            <Suspense fallback={null}>
              <MainNav mode="mobile" />
            </Suspense>
          </div>
        </div>
      </header>
      <div className="relative h-0.5 w-full overflow-hidden bg-border/60">
        <div className="animate-clario-sweep h-full w-1/4 bg-gradient-to-r from-transparent via-primary to-transparent" />
      </div>
      {children}
    </div>
  );
}
