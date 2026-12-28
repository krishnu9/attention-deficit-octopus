"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { authClient } from "@/lib/auth-client";
import { rememberUser } from "@/lib/capture-queue";
import { TOUR_KEY } from "@/lib/tour";
import { usePeople } from "@/components/people";
import { Octopus } from "@/components/octopus";

const links = [
  ["/today", "Today"],
  ["/inbox", "Inbox"],
  ["/week", "Week"],
  ["/projects", "Projects"],
  ["/settings", "Settings"],
];

/** Tells the owner that someone waits for approval. A dot, not a count. */
export function WaitingDot() {
  const { waiting } = usePeople();
  if (!waiting) return null;
  return (
    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-fg">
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
    <Link href="/today" className="flex items-center gap-2 rounded-xl">
      <Octopus className="h-11 w-11" />
      <span className="display text-[1.75rem] leading-none max-[22rem]:sr-only">
        Inky
      </span>
    </Link>
  );
}

/** The pages by name, along the top. Phones get the TabBar instead. */
export function TopLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="mr-auto hidden lg:block">
      <ul className="flex gap-1">
        {links.map(([href, name]) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl px-3.5 font-semibold ${
                  active
                    ? "bg-wash-strong"
                    : "underline-offset-4 hover:underline"
                }`}
              >
                {name}
                {href === "/settings" ? <WaitingDot /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-sheet pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl gap-0.5 p-1.5">
        {links.map(([href, name]) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href} className="min-w-0 flex-auto">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-12 items-center justify-center rounded-xl text-[0.9375rem] font-semibold focus-visible:-outline-offset-2 max-[22rem]:text-sm ${
                  active ? "bg-wash-strong" : ""
                }`}
              >
                {name}
                <span className="absolute right-1 top-1.5 flex">
                  {href === "/settings" ? <WaitingDot /> : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
