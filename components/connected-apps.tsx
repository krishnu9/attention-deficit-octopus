"use client";

import { useState } from "react";
import useSWR from "swr";
import { Hint } from "@/components/hint";
import { Card, LoadError, Skeleton, btnGhost, label } from "@/components/ui";
import { api, fetcher } from "@/lib/client";
import { MCP_PATH } from "@/lib/mcp/config";
import type { Connection } from "@/lib/mcp/connections";

const guides = [
  {
    app: "Claude",
    steps: [
      "Open Settings, then Connectors.",
      "Add a custom connector and paste the address.",
      "Press Connect and allow access here.",
    ],
  },
  {
    app: "ChatGPT",
    steps: [
      "On the web, turn on developer mode in Settings.",
      "Open Plugins, press plus, and add a custom MCP server.",
      "Paste the address, choose OAuth, and allow access here.",
    ],
  },
];

export function ConnectedApps() {
  const { data, error, mutate } = useSWR<Connection[]>(
    "/api/connections",
    fetcher,
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function copyAddress() {
    const address = window.location.origin + MCP_PATH;
    try {
      await navigator.clipboard.writeText(address);
      setMessage("Address copied.");
    } catch {
      setMessage(`Copy this address: ${address}`);
    }
  }

  async function remove(connection: Connection) {
    setBusy(connection.clientId);
    setMessage("");
    try {
      await api("/api/connections", {
        method: "DELETE",
        body: JSON.stringify({ clientId: connection.clientId }),
      });
      setMessage(`${connection.name} is disconnected.`);
    } catch {
      setMessage(`Could not disconnect ${connection.name}. Try again.`);
    } finally {
      await mutate().catch(() => {});
      setBusy(null);
    }
  }

  return (
    <Card>
      <p className={`${label} flex items-center`}>
        Claude and ChatGPT <Hint k="connectedApps" />
      </p>

      <div className="mt-3 space-y-2" aria-busy={!data && !error}>
        {!data && !error ? <Skeleton className="h-11 w-full" /> : null}
        {error && !data ? (
          <LoadError
            message="Could not load connected apps."
            onRetry={() => void mutate()}
          />
        ) : null}
        {data?.map((connection) => (
          <div
            key={connection.clientId}
            className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm"
          >
            <span className="min-w-0">
              <span className="block truncate">{connection.name}</span>
              <span className="block truncate text-xs text-muted">
                {connection.host ? `${connection.host} · ` : ""}
                {connection.canWrite ? "Can make changes" : "Can only look"}
              </span>
            </span>
            <button
              type="button"
              disabled={busy === connection.clientId}
              className="min-h-11 shrink-0 text-xs text-danger hover:underline disabled:opacity-40 sm:min-h-0"
              onClick={() => remove(connection)}
            >
              {busy === connection.clientId ? "Disconnecting…" : "Disconnect"}
            </button>
          </div>
        ))}
        {data?.length === 0 ? (
          <p className="text-sm text-muted">
            Talk to your tasks from an AI app. Copy the address, then follow the
            steps for your app.
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={copyAddress}
        className={`${btnGhost} mt-3`}
      >
        Copy address
      </button>
      <p role="status" className="mt-2 break-all text-xs text-muted">
        {message}
      </p>

      {guides.map((guide) => (
        <details key={guide.app} className="mt-2 text-sm">
          <summary className="cursor-pointer py-1">
            Connect {guide.app}
          </summary>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      ))}
    </Card>
  );
}
