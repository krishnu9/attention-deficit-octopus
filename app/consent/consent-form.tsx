"use client";

import { useState } from "react";
import { BusyButton, ErrorText, btnGhost, pageTitle } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { WRITE_SCOPE } from "@/lib/mcp/config";

export function ConsentForm({
  name,
  host,
  returnsTo,
  scopes,
  asksToWrite,
}: {
  name: string;
  host: string | null;
  returnsTo: string;
  scopes: string[];
  asksToWrite: boolean;
}) {
  const [canWrite, setCanWrite] = useState(asksToWrite);
  const [busy, setBusy] = useState<"allow" | "deny" | null>(null);
  const [error, setError] = useState("");

  async function answer(accept: boolean) {
    setBusy(accept ? "allow" : "deny");
    setError("");
    const granted = scopes.filter((scope) => canWrite || scope !== WRITE_SCOPE);
    // On success the auth client sends the browser back to the app.
    const { error: failed } = await authClient.oauth2.consent({
      accept,
      ...(accept && { scope: granted.join(" ") }),
    });
    if (failed) {
      setBusy(null);
      setError("That did not work. Go back to the app and connect again.");
    }
  }

  return (
    <>
      <h1 className={pageTitle}>Connect {name} to Inky?</h1>
      <p className="mt-2 break-words text-muted">
        {host ? `The request comes from ${host}. ` : ""}
        You will go back to {returnsTo}. Allow it only if you just started this.
      </p>

      <ul className="mt-6 space-y-2">
        <li className="rounded-xl border border-border bg-card px-4 py-3">
          See your tasks, daily plans, projects, and weekly reviews
        </li>
        {asksToWrite ? (
          <li>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
              <input
                type="checkbox"
                checked={canWrite}
                onChange={(event) => setCanWrite(event.target.checked)}
                className="h-5 w-5 shrink-0 accent-accent"
              />
              Add and change them, and run the focus timer
            </label>
          </li>
        ) : null}
      </ul>

      <div className="mt-4 empty:hidden">
        <ErrorText>{error}</ErrorText>
      </div>

      <div className="mt-6 flex gap-2">
        <BusyButton
          type="button"
          busy={busy === "allow"}
          disabled={busy !== null}
          onClick={() => answer(true)}
        >
          Allow
        </BusyButton>
        <BusyButton
          type="button"
          className={btnGhost}
          busy={busy === "deny"}
          disabled={busy !== null}
          onClick={() => answer(false)}
        >
          Cancel
        </BusyButton>
      </div>
      <p className="mt-6 text-sm text-muted">
        You can disconnect it anytime in Settings.
      </p>
    </>
  );
}
