"use client";

import { useState } from "react";
import { clock, countdown } from "@/lib/countdown";
import { Afloat } from "@/components/octopus";
import { btnGhost } from "@/components/ui";
import { useNow } from "@/components/use-sprint";
import { level } from "@/components/well";

const DEMO_SECONDS = 10;

/** Ten seconds of the real countdown. Nothing is recorded. */
export function InkDemo({ className = "h-56" }: { className?: string }) {
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const now = useNow(startedAt !== null);
  const state =
    startedAt && now !== null
      ? countdown({ startedAt, plannedMin: DEMO_SECONDS / 60 }, now)
      : null;
  const finished = state?.finished ?? false;

  const words = (
    <div className="flex h-full flex-col justify-between p-6">
      <p className="display text-2xl">
        {finished ? "Time's up. Stop, or carry on." : "Just ten seconds"}
      </p>
      <p className="display text-7xl leading-none tracking-normal! tabular-nums sm:text-8xl">
        {clock(state?.remaining ?? DEMO_SECONDS * 1000)}
      </p>
    </div>
  );

  return (
    <>
      <div
        className={`tank relative mt-24 ${className}`}
        style={level(finished ? 0 : (state?.fraction ?? 1))}
      >
        <div className="absolute inset-0 overflow-hidden rounded-[1.25rem] bg-wash">
          <div className="absolute inset-0">{words}</div>
        </div>
        {finished ? null : (
          <>
            <div className="floating pointer-events-none right-[8%] w-32">
              <Afloat className="w-full" />
            </div>
            <div className="absolute inset-0 overflow-hidden rounded-[1.25rem]">
              <div aria-hidden="true" className="ink-layer">
                {words}
              </div>
            </div>
          </>
        )}
      </div>
      <button
        className={`${btnGhost} mt-3 self-start`}
        disabled={startedAt !== null && !finished}
        onClick={() => setStartedAt(new Date().toISOString())}
      >
        {finished ? "Again" : "Try ten seconds"}
      </button>
    </>
  );
}
