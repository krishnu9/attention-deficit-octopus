"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSignOut } from "@/components/nav";
import { SignedOut } from "@/components/signed-out";
import { BusyButton, Skeleton, btnQuiet, pageTitle } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

export default function PendingPage() {
  const router = useRouter();
  // The auth client reads the session again when the tab regains focus.
  const {
    data: session,
    isPending,
    isRefetching,
    refetch,
  } = authClient.useSession();
  const { signingOut, signOut } = useSignOut();
  const access = session?.user.access;
  const declined = access === "declined";

  useEffect(() => {
    if (access !== "approved") return;
    router.replace("/today");
    router.refresh();
  }, [access, router]);

  return (
    <SignedOut mood={declined ? "awake" : "sleepy"}>
      {isPending ? (
        <Skeleton className="mt-5 h-40 w-full" />
      ) : (
        <div role="status">
          <h1 className={`${pageTitle}`}>
            {declined ? "This account has no access" : "Waiting for approval"}
          </h1>
          <p className="mt-4 text-lg">
            {declined
              ? "The owner of this Inky has not given it access. If that seems wrong, ask them."
              : "You are signed up. The owner of this Inky has to approve your account first. Nothing else is needed from you."}
          </p>
          {declined ? null : (
            <p className="mt-3">Come back later, or keep this page open.</p>
          )}
          <p className="mt-4 break-words text-[0.9375rem]">
            Signed in as {session?.user.email}
          </p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {declined ? null : (
          <BusyButton
            type="button"
            busy={isRefetching}
            disabled={isPending}
            onClick={() => void refetch()}
          >
            Check again
          </BusyButton>
        )}
        <BusyButton
          type="button"
          className={btnQuiet}
          busy={signingOut}
          onClick={signOut}
        >
          {signingOut ? "Signing out" : "Use another account"}
        </BusyButton>
      </div>
    </SignedOut>
  );
}
