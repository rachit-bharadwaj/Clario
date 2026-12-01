import { LoginCard } from "@/features/auth";
import { icons } from "@/public/icons";
import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="flex flex-col justify-between p-6 sm:p-12">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-lg font-bold"
        >
          <Image src={icons.clarioLogo} alt="Clario" width={26} height={26} />
          Clario
        </Link>

        <div className="mx-auto flex w-full max-w-md items-center justify-center py-12">
          <LoginCard />
        </div>

        <p className="text-xs text-muted-foreground">
          Traceable ADAS validation • BSM • CWA • LDP • CMSR
        </p>
      </div>

      <div className="relative hidden items-center justify-center border-l bg-muted/20 p-12 lg:flex">
        <div className="max-w-lg space-y-6 text-center">
          <div className="relative [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_100%)]">
            <Image
              src="/images/adas-workbench-light.jpg"
              alt="ADAS Validation Workbench illustration"
              width={1000}
              height={700}
              className="h-auto w-full object-contain"
              priority
            />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-heading text-xl font-semibold">
              From campaign trends to signal-level evidence
            </h2>
            <p className="text-sm text-muted-foreground">
              Inspect test runs, verify time alignment, compare software builds,
              and export traceable reports.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
