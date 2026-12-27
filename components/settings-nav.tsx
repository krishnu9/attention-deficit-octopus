"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { authClient } from "@/lib/auth-client";
import { fetcher } from "@/lib/client";
import type { HintKey } from "@/lib/hints";
import type { Connection } from "@/lib/mcp/connections";
import { THEME_KEY, readTheme, themes } from "@/lib/themes";
import { Hint } from "@/components/hint";
import { Icon } from "@/components/icons";
import { WaitingDot } from "@/components/nav";
import { usePeople } from "@/components/people";
import { Below, PageHeader, sectionTitle } from "@/components/ui";
import { useStored } from "@/components/use-stored";

type Topic = { href: string; name: string; hint?: HintKey };

/** The first one is what a wide screen shows at /settings. */
const topics: Topic[] = [
  { href: "/settings/colours", name: "Colours" },
  { href: "/settings/calendar", name: "Calendar", hint: "calendar" },
  { href: "/settings/ai-apps", name: "AI apps" },
  { href: "/settings/account", name: "Account" },
];
const PEOPLE: Topic = {
  href: "/settings/people",
  name: "People",
  hint: "people",
};

/** What each topic is set to now, so that nobody has to open it to check. */
function useStates(): Record<string, string | null | undefined> {
  const [theme] = useStored(THEME_KEY);
  const { data: session } = authClient.useSession();
  const { data: apps } = useSWR<Connection[]>("/api/connections", fetcher);
  const { waiting } = usePeople();
  return {
    "/settings/colours": themes[readTheme(theme)].name,
    "/settings/calendar":
      session && (session.user.calendarId ? "Calendar added" : "Not set up"),
    "/settings/ai-apps":
      apps &&
      (apps.map((app) => app.name).join(", ") || "Claude, ChatGPT and agents"),
    "/settings/account": session?.user.email,
    "/settings/people": waiting ? "Someone is waiting" : "Nobody is waiting",
  };
}

/** The phone's list of topics. Each one opens as its own page. */
function TopicList({ shown }: { shown: Topic[] }) {
  const states = useStates();
  return (
    <nav aria-label="Settings" className="-mt-6 lg:hidden">
      <ul className="divide-y divide-rule">
        {shown.map(({ href, name }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-18 items-center gap-3 rounded-[0.625rem] py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-lg font-semibold">
                  {name}
                  {href === PEOPLE.href ? <WaitingDot /> : null}
                </span>
                <span className="block min-h-6 truncate text-muted">
                  {states[href]}
                </span>
              </span>
              <Icon name="forward" className="h-5 w-5 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The same topics by name in the left margin, from 1024px. */
function TopicMargin({ shown, current }: { shown: Topic[]; current: Topic }) {
  return (
    <nav
      aria-label="Settings"
      className="sticky top-28 -ml-4 self-start max-lg:hidden"
    >
      <ul className="space-y-1">
        {shown.map((topic) => (
          <li key={topic.href}>
            <Link
              href={topic.href}
              aria-current={topic === current ? "page" : undefined}
              className={`flex min-h-11 items-center gap-2 rounded-[0.625rem] px-4 font-semibold ${
                topic === current
                  ? "sheet"
                  : "underline-offset-4 hover:underline"
              }`}
            >
              {topic.name}
              {topic === PEOPLE ? <WaitingDot /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * One topic at a time. A wide screen keeps the topics beside it. A phone shows
 * the list at /settings, and each topic on a page that leads back to the list.
 */
export function SettingsFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { people } = usePeople();
  const open = [...topics, PEOPLE].find(({ href }) => href === pathname);
  const current = open ?? topics[0];
  const shown = people ? [...topics, PEOPLE] : topics;
  const hint = current.hint ? <Hint k={current.hint} /> : null;

  return (
    <>
      <div className="max-lg:hidden">
        <PageHeader title="Settings" />
      </div>
      <div className="lg:hidden">
        {open ? (
          <PageHeader
            title={open.name}
            hint={hint}
            back={{ href: "/settings", name: "Settings" }}
          />
        ) : (
          <PageHeader title="Settings" />
        )}
      </div>

      <Below>
        {open ? null : <TopicList shown={shown} />}
        <div
          className={`gap-x-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] ${
            open ? "" : "max-lg:hidden"
          }`}
        >
          <TopicMargin shown={shown} current={current} />
          <div className="min-w-0">
            <h2 className={`${sectionTitle} mb-5 mt-1.5 max-lg:hidden`}>
              {current.name}
              {hint}
            </h2>
            {children}
          </div>
        </div>
      </Below>
    </>
  );
}
