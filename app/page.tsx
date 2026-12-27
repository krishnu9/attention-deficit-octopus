import Link from "next/link";
import { Octopus } from "@/components/octopus";
import { Below, Section, Sheet, btn } from "@/components/ui";

const link = "font-semibold underline underline-offset-4";

/** What a visitor sees. The proxy sends anyone signed in to Today. */
export default function HomePage() {
  return (
    <main className="pb-16">
      <Sheet className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h1 className="display text-7xl leading-none sm:text-8xl">Inky</h1>
          <p className="mt-4 max-w-xl text-xl">
            A small daily system for ADHD brains. Pick one task, make the first
            step tiny, and start.
          </p>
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
        <Section title="What it does">
          <ul className="max-w-2xl list-disc space-y-2 pl-5">
            <li>
              Helps you choose one thing for today, to fit the energy you have.
            </li>
            <li>Turns a task into a first step small enough to begin.</li>
            <li>Shows focus time as ink that drains from the page.</li>
            <li>Keeps stray thoughts in an inbox until you want to sort them.</li>
            <li>Shows what you really did each week. No streaks, no guilt.</li>
          </ul>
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
