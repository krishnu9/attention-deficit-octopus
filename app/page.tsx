import Link from "next/link";
import { CatchDemo, EnergyDemo, StepDemo } from "@/components/home-demos";
import { InkDemo } from "@/components/ink-demo";
import { Octopus } from "@/components/octopus";
import { btn, btnGhost, sectionTitle, wrap } from "@/components/ui";
import { WeekChart } from "@/components/week-chart";
import { Pool } from "@/components/well";
import { PROMISE, TAGLINE } from "@/lib/brand";

const link = "font-semibold underline underline-offset-4";
const heading = "display text-4xl leading-none sm:text-6xl";
const lead = "mt-4 max-w-xl text-lg sm:text-xl";

const SAMPLE_WEEK = [35, 0, 70, 25, 90, 0, 15].map((minutes, day) => ({
  date: `2026-12-${21 + day}`,
  minutes,
}));

/**
 * What a visitor sees. The proxy sends anyone signed in to Today. Each part names
 * a trait and lets people try what Inky does with it, with the app's own controls.
 */
export default function HomePage() {
  return (
    <main className="overflow-x-clip">
      <div className="flex min-h-dvh flex-col">
        <header
          className={`${wrap} flex items-center justify-between pt-[max(1rem,env(safe-area-inset-top))]`}
        >
          <p className="flex items-center gap-2">
            <Octopus className="h-11 w-11" />
            <span className="display text-[1.75rem] leading-none">Inky</span>
          </p>
          <Link href="/login" className={btnGhost}>
            Sign in
          </Link>
        </header>
        <div
          className={`${wrap} flex flex-1 flex-col justify-center pb-40 pt-12 sm:pb-28`}
        >
          <h1 className="display relative z-10 max-w-4xl text-[3.75rem] leading-[0.95] sm:text-8xl lg:text-[7.5rem] lg:leading-[0.9]">
            {TAGLINE}
          </h1>
          <p className="mt-5 max-w-md text-xl">{PROMISE}</p>
          <Link href="/login" className={`${btn} mt-8 self-start`}>
            Sign in or ask to join
          </Link>
        </div>
        <Pool />
      </div>

      <div className={`${wrap} space-y-28 py-24 sm:space-y-44 sm:py-36`}>
        <section className="grid items-center gap-x-20 gap-y-8 lg:grid-cols-2">
          <div>
            <h2 className={heading}>Lots of ideas? Catch them.</h2>
            <p className={lead}>
              Write each one down before it vanishes. It waits in your inbox
              until you want it. Try it here; nothing is saved.
            </p>
          </div>
          <CatchDemo />
        </section>

        <section>
          <h2 className={heading}>Energy comes and goes.</h2>
          <p className={`${lead} mb-8`}>
            Say how much you have today. Inky suggests one thing that fits, and
            takes its colour from your answer.
          </p>
          <EnergyDemo />
        </section>

        <section>
          <h2 className={heading}>Hard to start? Make it tiny.</h2>
          <p className={`${lead} mb-12`}>
            Shrink the task to a first step so small that you can just begin.
          </p>
          <StepDemo />
        </section>

        <section>
          <h2 className={heading}>Losing track of time? See it.</h2>
          <p className={lead}>
            Focus time is ink that drains down the page, so you can see what is
            left.
          </p>
          <InkDemo className="h-72 sm:h-[26rem]" />
        </section>

        <section className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <WeekChart days={SAMPLE_WEEK} today="2026-12-25" />
          <div className="max-lg:order-first">
            <h2 className={heading}>The work you really did.</h2>
            <p className={lead}>
              Each week, Inky shows your focus day by day. No streaks, no guilt.
              This is a sample week.
            </p>
          </div>
        </section>

        <section className="grid gap-x-16 gap-y-12 border-t border-rule pt-10 lg:grid-cols-2">
          <div>
            <h2 className={sectionTitle}>Joining</h2>
            <p className="mt-3 max-w-xl">
              Sign up with your Google account. The owner of this Inky approves
              each new person, and then the app opens. Inky asks Google only for
              your name, email address, and profile picture. It cannot read your
              Gmail, Drive, or contacts.
            </p>
            <Link href="/login" className={`${btn} mt-6`}>
              Sign in or ask to join
            </Link>
          </div>
          <div>
            <h2 className={sectionTitle}>Your data</h2>
            <p className="mt-3 max-w-xl">
              Your tasks and plans are used to run Inky for you, and nothing
              else. Read the{" "}
              <Link href="/privacy" className={link}>
                privacy policy
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
