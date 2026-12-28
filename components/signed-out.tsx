import type { Mood } from "@/components/octopus";
import { Pool } from "@/components/well";
import { wrap } from "@/components/ui";

/** The pages outside the app: what to do, above a pool of ink with Inky in it. */
export function SignedOut({
  mood,
  children,
}: {
  mood?: Mood;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col overflow-x-clip">
      <div
        className={`${wrap} flex flex-1 flex-col justify-center pb-32 pt-[max(2.5rem,env(safe-area-inset-top))] sm:pb-14`}
      >
        <div className="relative z-10 w-full max-w-sm">{children}</div>
      </div>
      <Pool mood={mood} className="h-20 sm:h-48" />
    </main>
  );
}
