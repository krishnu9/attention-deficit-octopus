import Link from "next/link";
import { Octopus } from "@/components/octopus";
import { Below, Section, Sheet, btn } from "@/components/ui";
import { PROMISE, TAGLINE } from "@/lib/brand";

/** How ADHD can feel, and what Inky does with it. The tour follows the same order. */
const traits: [string, string][] = [
  [
    "Lots of ideas",
    "Catch each one before it vanishes. It waits in your inbox until you want it.",
  ],
  [
    "Energy that comes and goes",
    "Say how much you have today, and Inky suggests one thing that fits.",
  ],
  [
    "Hard to start",
    "Shrink the task to a first step so small that you can just begin.",
  ],
  [
    "Losing track of time",
    "Focus time is ink that drains down the page, so you can see what is left.",
  ],
];

const link = "font-semibold underline underline-offset-4";

/** What a visitor sees. The proxy sends anyone signed in to Today. */
export default function HomePage() {
  return (
    <main className="pb-16">
      <Sheet className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h1 className="display text-7xl leading-none sm:text-8xl">Inky</h1>
          <p className="display mt-5 max-w-xl text-3xl leading-tight sm:text-4xl">
            {TAGLINE}
          </p>
          <p className="mt-3 max-w-xl text-xl">{PROMISE}</p>
          <Link href="/login" className={`${btn} mt-8`}>
            Sign in or ask to join
          </Link>
        </div>
        <Octopus
          mood="happy"
          className="order-first h-36 w-36 sm:order-none sm:h-64 sm:w-64"
        />
      </Sheet>
      <Below>
        <Section title="How it works with you">
          <dl className="grid max-w-3xl gap-x-10 gap-y-7 sm:grid-cols-2">
            {traits.map(([trait, help]) => (
              <div key={trait}>
                <dt className="display text-xl leading-snug">{trait}</dt>
                <dd className="mt-1">{help}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-2xl">
            Each week, Inky shows the work you really did. No streaks, no guilt.
          </p>
        </Section>
        <Section title="Joining">
          <p className="max-w-2xl">
            Sign up with your Google account. The owner of this Inky approves
            each new person, and then the app opens. Inky asks Google only for
            your name, email address, and profile picture. It cannot read your
            Gmail, Drive, or contacts.
          </p>
        </Section>
        <Section title="Your data">
          <p className="max-w-2xl">
            Your tasks and plans are used to run Inky for you, and nothing else.
            Read the{" "}
            <Link href="/privacy" className={link}>
              privacy policy
            </Link>
            .
          </p>
        </Section>
      </Below>
    </main>
  );
}
