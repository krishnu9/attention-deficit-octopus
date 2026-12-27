"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { authClient } from "@/lib/auth-client";
import { rememberUser } from "@/lib/capture-queue";
import { TOUR_KEY } from "@/lib/tour";
import { usePeople } from "@/components/people";
import { Spinner, btnGhost } from "@/components/ui";
import { Octopus } from "@/components/octopus";
import { Icon, type IconName } from "@/components/icons";

const links: [string, string, IconName][] = [
  ["/today", "Today", "today"],
  ["/inbox", "Inbox", "inbox"],
  ["/week", "Week", "week"],
  ["/projects", "Projects", "projects"],
  ["/settings", "Settings", "settings"],
];

/** Tells the owner that someone waits for approval. A dot, not a count. */
function WaitingDot({ href }: { href: string }) {
  const { people } = usePeople();
  if (href !== "/settings") return null;
  if (!people?.some((person) => person.access === "pending")) return null;
  return (
    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent">
      <span className="sr-only">Someone is waiting for approval</span>
    </span>
  );
}

export function useSignOut() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      rememberUser(localStorage, null);
      localStorage.removeItem("inky.energy");
      // The next person to sign in here may be new.
      localStorage.removeItem(`inky.${TOUR_KEY}`);
      delete document.documentElement.dataset.energy;
      // Nothing this person loaded may show for the next one.
      await mutate(() => true, undefined, { revalidate: false });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return { signingOut, signOut };
}

export function Brand() {
  return (
    <Link href="/today" className="flex items-center gap-2.5 rounded-xl">
      <Octopus className="h-10 w-10" />
      <span className="font-display text-2xl font-bold tracking-tight">
        Inky
      </span>
    </Link>
  );
}

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg px-1">
        {links.map(([href, name, icon]) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs transition-colors focus-visible:-outline-offset-2 ${
                  active ? "font-bold text-fg" : "font-medium text-muted"
                }`}
              >
                <span
                  className={`relative grid h-7 w-12 place-items-center rounded-full ${active ? "bg-tint text-accent" : ""}`}
                >
                  <Icon name={icon} className="h-5 w-5" />
                  <span className="absolute right-1.5 top-0 flex">
                    <WaitingDot href={href} />
                  </span>
                </span>
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function Sidebar({
  capturing,
  onCapture,
}: {
  capturing: boolean;
  /** Missing on Inbox, which has the capture field on the page. */
  onCapture?: () => void;
}) {
  const pathname = usePathname();
  const { signingOut, signOut } = useSignOut();

  return (
    <div className="flex h-full flex-col gap-7 overflow-y-auto px-4 py-8">
      <Brand />

      {onCapture ? (
        <button
          type="button"
          aria-expanded={capturing}
          aria-controls="quick-capture"
          aria-keyshortcuts="c"
          onClick={onCapture}
          className={`${btnGhost} justify-start!`}
        >
          <Icon name={capturing ? "close" : "plus"} />
          <span className="flex-1 text-left">
            {capturing ? "Close" : "Capture"}
          </span>
          <kbd className="font-mono text-sm font-normal text-muted">C</kbd>
        </button>
      ) : null}

      <nav aria-label="Main" className="flex-1">
        <ul className="space-y-1">
          {links.map(([href, name, icon]) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-4 transition-colors ${
                    active
                      ? "bg-tint font-bold"
                      : "font-medium text-muted hover:text-fg"
                  }`}
                >
                  <Icon name={icon} className="h-5 w-5 shrink-0" />
                  {name}
                  <WaitingDot href={href} />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        onClick={signOut}
        disabled={signingOut}
        aria-busy={signingOut}
        className="flex min-h-11 items-center gap-3 rounded-xl px-4 font-medium text-muted transition-colors hover:text-fg disabled:opacity-50"
      >
        {signingOut ? (
          <Spinner className="h-5 w-5" />
        ) : (
          <Icon name="signout" className="h-5 w-5 shrink-0" />
        )}
        {signingOut ? "Signing out" : "Sign out"}
      </button>
    </div>
  );
}
