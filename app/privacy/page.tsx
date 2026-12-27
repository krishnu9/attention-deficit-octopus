import type { Metadata } from "next";
import Link from "next/link";
import { Below, PageHeader, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy policy · Inky",
  description: "What Inky stores about you, and why.",
};

const list = "max-w-2xl list-disc space-y-2 pl-5";
const text = "max-w-2xl space-y-3";
const link = "font-semibold underline underline-offset-4";

// Keep this true. A change to what Inky stores or shares belongs here as well.
export default function PrivacyPage() {
  return (
    <main className="pb-16">
      <PageHeader title="Privacy policy" note="Last changed 27 December 2026" />
      <Below>
        <Section title="In short">
          <p className={text}>
            Inky stores what it needs to run your account and your days. It has
            no ads and no tracking, and your data is never sold.
          </p>
        </Section>
        <Section title="What Google shares">
          <div className={text}>
            <p>
              If you sign in with Google, Inky receives your name, email address,
              profile picture, and Google account ID. It also stores the sign-in
              tokens that Google issues with them.
            </p>
            <p>
              Inky uses this only to create your account, sign you in, and show
              the owner who is asking to join. It does not ask for access to your
              Gmail, Drive, contacts, or calendar.
            </p>
          </div>
        </Section>
        <Section title="What Inky stores">
          <ul className={list}>
            <li>
              What you write: tasks, notes, goals, projects, daily plans, and
              weekly reviews.
            </li>
            <li>
              What you record: energy, focus time, ratings, and your settings.
            </li>
            <li>
              Each sign-in, with its time, IP address, and browser type. A cookie
              keeps you signed in.
            </li>
            <li>
              On your own device: small settings, and anything you capture while
              offline until it is sent.
            </li>
          </ul>
        </Section>
        <Section title="Who can see it">
          <ul className={list}>
            <li>
              Other people who use Inky cannot see your tasks or plans.
            </li>
            <li>
              The owner sees your name, email address, and whether you have
              access. The owner also runs the database, so they are technically
              able to reach what is stored in it.
            </li>
            <li>
              Vercel hosts the app and Neon hosts the database. They handle the
              data only to provide that service.
            </li>
            <li>
              An app you connect, such as Claude or ChatGPT, or an agent you give
              a key, can see your Inky data. You choose this, and can end it in
              Settings.
            </li>
            <li>
              If you set up calendar reminders, Inky writes them to the Google
              calendar you shared with it.
            </li>
          </ul>
        </Section>
        <Section title="Keeping and deleting">
          <div className={text}>
            <p>
              Your data is kept while you have an account. Losing access does not
              delete it.
            </p>
            <p>
              To get a copy, or to have your account and data deleted, write to
              the owner at the support address that Google shows on its sign-in
              screen for Inky. You can also remove Inky from your Google account
              in{" "}
              <a
                href="https://myaccount.google.com/connections"
                className={link}
              >
                Google&apos;s connection settings
              </a>
              .
            </p>
          </div>
        </Section>
        <p>
          <Link href="/" className={link}>
            About Inky
          </Link>
        </p>
      </Below>
    </main>
  );
}
