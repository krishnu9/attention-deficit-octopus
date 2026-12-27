"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSignOut } from "@/components/nav";
import { Octopus } from "@/components/octopus";
import { BusyButton, Skeleton, btnQuiet, pageTitle } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

export default function PendingPage() {
  const router = useRouter();
  // The auth client reads the session again when the tab regains focus.
  const { data: session, isPending, isRefetching, refetch } =
    authClient.useSession();
  const { signingOut, signOut } = useSignOut();
  const access = session?.user.access;
  const declined = access === "declined";

  useEffect(() => {
    if (access !== "approved") return;
    router.replace("/today");
    router.refresh();
  }, [access, router]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6 py-10">
      <Octopus className="h-24 w-24" mood={declined ? "awake" : "sleepy"} />
      {isPending ? (
        <Skeleton className="mt-5 h-40 w-full" />
      ) : (
        <div role="status">
          <h1 className={`${pageTitle} mt-5`}>
            {declined ? "This account has no access" : "Waiting for approval"}
          </h1>
          <p className="mt-2 text-lg text-muted">
            {declined
              ? "The owner of this Inky has not given it access. If that seems wrong, ask them."
              : "You are signed up. The owner of this Inky has to approve your account first. Nothing else is needed from you."}
          </p>
          {declined ? null : (
            <p className="mt-2 text-muted">
              Come back later, or keep this page open.
            </p>
          )}
          <p className="mt-4 break-words text-sm text-muted">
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
    </main>
  );
}
