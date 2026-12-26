"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar, { TabBar } from "@/components/nav";
import DayRail from "@/components/day-rail";
import { CaptureForm } from "@/components/capture-form";
import { Icon } from "@/components/icons";
import { btnGhost } from "@/components/ui";
import { useOfflineSync, useOnline } from "@/components/use-offline";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Holds the page Capture was opened on, so moving to another page closes it.
  const [captureOn, setCaptureOn] = useState<string | null>(null);
  const [dateLabel, setDateLabel] = useState("");
  const online = useOnline();
  useOfflineSync();

  // Inbox already has the capture field at the top.
  const onInbox = pathname.startsWith("/inbox");
  const capturing = captureOn === pathname && !onInbox;

  useEffect(() => {
    // Deferred so prerender never evaluates new Date().
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDateLabel(
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    );
  }, []);

  return (
    <div className="min-h-dvh bg-bg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-card lg:block">
        <Sidebar />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-card pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-3 px-4 sm:px-6">
            <span className="text-sm font-semibold lg:hidden">Inky</span>

            <p className="hidden min-w-0 truncate text-xs font-medium uppercase tracking-wide text-muted sm:block">
              {dateLabel || "Today"}
            </p>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              <div className="hidden lg:block">
                <Link href="/inbox" className={`${btnGhost} gap-1.5`}>
                  <Icon name="plus" className="h-4 w-4" />
                  Capture
                </Link>
              </div>
              {!onInbox ? (
                <button
                  type="button"
                  aria-expanded={capturing}
                  aria-controls="quick-capture"
                  onClick={() => setCaptureOn(capturing ? null : pathname)}
                  className={`${btnGhost} gap-1.5 lg:hidden`}
                >
                  <Icon
                    name={capturing ? "close" : "plus"}
                    className="h-4 w-4"
                  />
                  {capturing ? "Close" : "Capture"}
                </button>
              ) : null}
            </div>
          </div>

          {capturing ? (
            <div
              id="quick-capture"
              className="mx-auto w-full max-w-5xl px-4 pb-3 sm:px-6 lg:hidden"
            >
              <CaptureForm autoFocus confirm />
            </div>
          ) : null}

          {!online ? (
            <p
              role="status"
              className="border-t border-border px-4 py-2 text-center text-xs text-muted"
            >
              You are offline. You can still capture.
            </p>
          ) : null}
        </header>

        <div className="mx-auto flex w-full max-w-5xl items-start gap-6 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 sm:px-6">
          <main className="min-w-0 flex-1">{children}</main>
          <aside className="hidden w-64 shrink-0 xl:block">
            <DayRail />
          </aside>
        </div>
      </div>

      <TabBar />
    </div>
  );
}
