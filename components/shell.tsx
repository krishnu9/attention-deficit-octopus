"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { fetcher, type DailyPlan } from "@/lib/client";
import { countdown, duration } from "@/lib/countdown";
import { CaptureForm } from "@/components/capture-form";
import { FocusView } from "@/components/focus-view";
import { Icon } from "@/components/icons";
import { Brand, TabBar, TopLinks } from "@/components/nav";
import { btnGhost, wrap } from "@/components/ui";
import { useOfflineSync, useOnline } from "@/components/use-offline";
import { useNow, useSprint } from "@/components/use-sprint";
import { useStored } from "@/components/use-stored";
import { useToday } from "@/components/use-today";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Holds the page Capture was opened on, so moving to another page closes it.
  const [captureOn, setCaptureOn] = useState<string | null>(null);
  const [oneThing] = useStored("one-thing");
  const online = useOnline();
  useOfflineSync();
  useEnergyColour();

  // Inbox already has the capture field at the top.
  const canCapture = !pathname.startsWith("/inbox");
  const capturing = captureOn === pathname && canCapture;
  const bare = oneThing === "on" && pathname.startsWith("/today");
  const toggleCapture = () => setCaptureOn(capturing ? null : pathname);

  useEffect(() => {
    if (!canCapture) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCaptureOn(null);
      if (event.key !== "c" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isTyping(event.target) || document.querySelector("dialog[open]")) {
        return;
      }
      event.preventDefault();
      setCaptureOn(pathname);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [canCapture, pathname]);

  return (
    <div className="min-h-dvh">
      <header className="sheet sticky top-0 z-30 pt-[env(safe-area-inset-top)]">
        {bare ? null : (
          <div
            className={`${wrap} flex h-17 items-center justify-between gap-6 lg:h-20`}
          >
            <Brand />
            <TopLinks />
            {canCapture ? (
              <button
                type="button"
                aria-expanded={capturing}
                aria-controls="quick-capture"
                aria-keyshortcuts="c"
                onClick={toggleCapture}
                className={btnGhost}
              >
                <Icon name={capturing ? "close" : "plus"} />
                {capturing ? "Close" : "Capture"}
                <kbd className="ml-1 font-mono text-sm font-normal text-fg/70 max-lg:hidden">
                  C
                </kbd>
              </button>
            ) : null}
          </div>
        )}

        {capturing ? (
          <div id="quick-capture" className={`${wrap} pb-4 pt-1`}>
            <CaptureForm autoFocus confirm />
          </div>
        ) : null}

        {!online ? (
          <p
            role="status"
            className="bg-card px-4 py-2 text-center text-[0.9375rem] font-medium"
          >
            You are offline. You can still capture.
          </p>
        ) : null}

        <RunningBar />
      </header>

      <main className="pb-[calc(8rem+env(safe-area-inset-bottom))] lg:pb-24">
        {children}
      </main>

      {bare ? null : <TabBar />}
      <FocusView />
    </div>
  );
}

/** The papers from globals.css in light and dark, as the browser bar needs them. */
const sheets = {
  none: ["#f5d243", "#66460c"],
  low: ["#91c6e6", "#174365"],
  med: ["#85ddaf", "#1b4a35"],
  high: ["#fe927b", "#733024"],
} as const;

/** Colours the app by the energy set for today. See globals.css. */
function useEnergyColour() {
  const date = useToday();
  const { data: plan } = useSWR<DailyPlan>(
    date ? `/api/v1/daily?date=${date}` : null,
    fetcher,
  );
  const energy = plan?.energy;
  useEffect(() => {
    if (!plan) return;
    if (energy) document.documentElement.dataset.energy = energy;
    else delete document.documentElement.dataset.energy;
    // The layout reads this before the first paint.
    localStorage.setItem("inky.energy", `${plan.date}:${energy ?? ""}`);
    // Phones paint the bar above the page in the same paper.
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      const dark = meta.getAttribute("media")?.includes("dark");
      meta.setAttribute("content", sheets[energy ?? "none"][dark ? 1 : 0]);
    }
  }, [plan, energy]);
}

/** The way back to a sprint that was left running. */
function RunningBar() {
  const sprint = useSprint();
  const [minimised, setMinimised] = useStored("minimised");
  const show = Boolean(sprint) && minimised === sprint?.id;
  const now = useNow(show);
  if (!sprint || !show || now === null) return null;

  const { remaining, elapsed, finished } = countdown(sprint, now);
  const name = sprint.kind === "break" ? "Break" : "Focus";
  return (
    <div className={`${wrap} pb-3`}>
      <button
        onClick={() => setMinimised(null)}
        className="flex min-h-12 w-full items-center gap-2 rounded-[0.625rem] bg-ink px-4 py-2 text-left font-semibold text-ink-fg"
      >
        <Icon name="clock" className="h-5 w-5" />
        <span className="flex-1">
          {finished
            ? `${name}: time's up`
            : remaining === null
              ? `${name}: ${duration(elapsed / 60_000)} so far`
              : `${name}: ${duration(Math.ceil(remaining / 60_000))} left`}
        </span>
        <span className="underline underline-offset-4">Open</span>
      </button>
    </div>
  );
}
