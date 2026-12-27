import { Octopus, type Mood } from "@/components/octopus";

/** The pages outside the app: one sheet of paper, and Inky climbing in from the side. */
export function SignedOut({
  mood,
  children,
}: {
  mood?: Mood;
  children: React.ReactNode;
}) {
  return (
    <main className="sheet relative flex min-h-dvh overflow-clip">
      <Octopus
        mood={mood}
        className="pointer-events-none absolute -right-20 -top-10 h-72 w-72 rotate-12 sm:-right-28 sm:h-96 sm:w-96 lg:-right-32 lg:-bottom-24 lg:top-auto lg:h-[52rem] lg:w-[52rem] lg:-rotate-6"
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col justify-end px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-60 sm:justify-center sm:px-8 sm:py-10">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  );
}
