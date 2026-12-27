"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Hint } from "@/components/hint";
import {
  BusyButton,
  Notice,
  Part,
  Skeleton,
  btnGhost,
  btnQuiet,
  input,
} from "@/components/ui";

type ApiKey = {
  id: string;
  name: string | null;
  start: string | null;
  createdAt: string | Date;
};

export function AgentKeys() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKey, setNewKey] = useState("");
  const [keyName, setKeyName] = useState("agents");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [loadingKeys, setLoadingKeys] = useState(true);

  async function loadKeys() {
    try {
      const { data } = await authClient.apiKey.list();
      setKeys((data?.apiKeys ?? []) as unknown as ApiKey[]);
    } finally {
      setLoadingKeys(false);
    }
  }

  useEffect(() => {
    void loadKeys();
  }, []);

  async function createKey(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setNewKey("");
    setBusy("create");
    try {
      const { data, error } = await authClient.apiKey.create({
        name: keyName || "agents",
      });
      if (error) {
        setMessage(error.message ?? "Could not create key");
        return;
      }
      setNewKey(data?.key ?? "");
      setMessage("Copy the key now. It will not be shown again.");
      await loadKeys();
    } finally {
      setBusy(null);
    }
  }

  async function deleteKey(id: string) {
    setBusy(`delete:${id}`);
    setMessage("");
    setNewKey("");
    try {
      await authClient.apiKey.delete({ keyId: id });
      await loadKeys();
    } finally {
      setBusy(null);
    }
  }

  return (
    <Part title="Agent API keys" hint={<Hint k="agentKeys" />}>
      <div className="divide-y divide-rule" aria-busy={loadingKeys}>
        {loadingKeys ? <Skeleton className="h-11 w-full" /> : null}
        {keys.map((key) => (
          <div
            key={key.id}
            className="flex items-center justify-between gap-2 py-2"
            aria-busy={busy === `delete:${key.id}`}
          >
            <span>
              {key.name || "key"}
              <span className="ml-2 font-mono text-sm text-muted">
                {key.start}…
              </span>
            </span>
            <button
              disabled={busy === `delete:${key.id}`}
              className={`${btnQuiet} shrink-0 text-danger!`}
              onClick={() => deleteKey(key.id)}
            >
              {busy === `delete:${key.id}` ? "Revoking…" : "Revoke"}
            </button>
          </div>
        ))}
        {!loadingKeys && keys.length === 0 ? (
          <p className="text-muted">No keys yet.</p>
        ) : null}
      </div>
      <form onSubmit={createKey} className="mt-3 flex max-w-2xl gap-3">
        <input
          value={keyName}
          onChange={(event) => setKeyName(event.target.value)}
          placeholder="Key name"
          aria-label="Key name"
          className={input}
        />
        <BusyButton
          className={`${btnGhost} whitespace-nowrap`}
          busy={busy === "create"}
        >
          {busy === "create" ? "Creating" : "Create key"}
        </BusyButton>
      </form>
      <Notice>{message}</Notice>
      {newKey ? (
        <div className="mt-3">
          <p className="text-sm text-muted">Your new key:</p>
          <code className="mt-1 block break-all rounded-[0.625rem] border border-field bg-card p-3 font-mono text-sm">
            {newKey}
          </code>
        </div>
      ) : null}
      <p className="mt-3 text-muted">
        Use it as <code>Authorization: Bearer &lt;key&gt;</code>.
      </p>
    </Part>
  );
}
