"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { TOUR_KEY, TOUR_START } from "@/lib/tour";
import { Icon } from "@/components/icons";
import { useSignOut } from "@/components/nav";
import { BusyButton, btnGhost, btnQuiet } from "@/components/ui";
import { useDismiss } from "@/components/use-dismiss";
import { useStored } from "@/components/use-stored";

/** Who is signed in, and the way out. In the top bar on every screen size. */
export function ProfileMenu() {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [, setTour] = useStored(TOUR_KEY);
  const { data: session } = authClient.useSession();
  const { signingOut, signOut } = useSignOut();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Your profile"
        aria-expanded={open}
        aria-controls="profile-menu"
        onClick={() => setOpen(!open)}
        className={`${btnGhost} w-11 px-0!`}
      >
        <Icon name="person" className="h-6 w-6" />
      </button>
      {open ? (
        <div
          id="profile-menu"
          className="absolute right-0 top-14 z-20 w-72 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-card p-5 shadow-[0_1.25rem_3rem_-1rem_rgb(8_16_40/0.45)] ring-1 ring-rule"
        >
          <p className="break-words text-xl font-medium">
            {session?.user.name}
          </p>
          <p className="break-words text-[0.9375rem] text-muted">
            {session?.user.email}
          </p>
          <BusyButton
            className={`${btnGhost} mt-4 w-full`}
            busy={signingOut}
            onClick={signOut}
          >
            {signingOut ? "Signing out" : "Sign out"}
          </BusyButton>
          <button
            type="button"
            className={`${btnQuiet} mt-3 w-full`}
            onClick={() => {
              close();
              setTour(TOUR_START);
              router.push("/today");
            }}
          >
            Show me around
          </button>
        </div>
      ) : null}
    </div>
  );
}
