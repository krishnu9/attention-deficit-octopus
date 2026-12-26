"use client";

import { useState } from "react";
import { BusyButton, btnGhost } from "@/components/ui";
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
      <h1 className="text-2xl font-semibold">Connect {name} to Inky?</h1>
      <p className="mt-2 break-words text-sm text-muted">
        {host ? `The request comes from ${host}. ` : ""}
        You will go back to {returnsTo}. Allow it only if you just started this.
      </p>

      <ul className="mt-6 space-y-2 text-sm">
        <li className="rounded-lg border border-border bg-card px-3 py-2">
          See your tasks, daily plans, projects, and weekly reviews
        </li>
        {asksToWrite ? (
          <li>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-card px-3 py-2">
              <input
                type="checkbox"
                checked={canWrite}
                onChange={(event) => setCanWrite(event.target.checked)}
                className="h-4 w-4 shrink-0"
              />
              Add and change them, and run the focus timer
            </label>
          </li>
        ) : null}
      </ul>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      ) : null}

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
      <p className="mt-6 text-xs text-muted">
        You can disconnect it anytime in Settings.
      </p>
    </>
  );
}
