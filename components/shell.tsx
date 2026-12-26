"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { fetcher, type DailyPlan } from "@/lib/client";
import { countdown, duration } from "@/lib/countdown";
import { CaptureForm } from "@/components/capture-form";
import { FocusView } from "@/components/focus-view";
import { Icon } from "@/components/icons";
import Sidebar, { Brand, TabBar } from "@/components/nav";
import { btnGhost } from "@/components/ui";
import { useOfflineSync, useOnline } from "@/components/use-offline";
import { useNow, useSprint } from "@/components/use-sprint";
import { useStored } from "@/components/use-stored";
import { useToday } from "@/components/use-today";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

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
      {bare ? null : (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 lg:block">
          <Sidebar
            capturing={capturing}
            onCapture={canCapture ? toggleCapture : undefined}
          />
        </aside>
      )}

      <div className={bare ? "" : "lg:pl-60"}>
        <header className="sticky top-0 z-30 bg-bg pt-[env(safe-area-inset-top)]">
          {bare ? null : (
            <div className="flex h-16 items-center justify-between px-4 sm:px-8 lg:hidden">
              <Brand />
              {canCapture ? (
                <button
                  type="button"
                  aria-expanded={capturing}
                  aria-controls="quick-capture"
                  onClick={toggleCapture}
                  className={btnGhost}
                >
                  <Icon name={capturing ? "close" : "plus"} />
                  {capturing ? "Close" : "Capture"}
                </button>
              ) : null}
            </div>
          )}

          {capturing ? (
            <div
              id="quick-capture"
              className="mx-auto w-full max-w-4xl px-4 pb-3 sm:px-8 lg:pt-5"
            >
              <CaptureForm autoFocus confirm />
            </div>
          ) : null}

          {!online ? (
            <p
              role="status"
              className="bg-tint px-4 py-2 text-center text-sm font-medium"
            >
              You are offline. You can still capture.
            </p>
          ) : null}

          <RunningBar />
        </header>

        <main className="mx-auto w-full max-w-4xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-4 sm:px-8 lg:pb-16 lg:pt-10">
          {children}
        </main>
      </div>

      {bare ? null : <TabBar />}
      <FocusView />
    </div>
  );
}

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
    <div className="mx-auto w-full max-w-4xl px-4 pb-2 sm:px-8 lg:pt-5">
      <button
        onClick={() => setMinimised(null)}
        className="flex min-h-11 w-full items-center gap-2 rounded-xl bg-ink px-4 py-2 text-left font-semibold text-ink-fg"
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
