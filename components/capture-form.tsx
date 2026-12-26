"use client";

import { useState } from "react";
import { BusyButton, input } from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import { capture } from "@/components/use-offline";

export function CaptureForm({
  autoFocus,
  confirm = false,
}: {
  autoFocus?: boolean;
  /** Say where the capture went. Not needed when the inbox is on screen. */
  confirm?: boolean;
}) {
  const [title, setTitle] = useState("");
  const [saved, setSaved] = useState("");
  const { busy, error, run } = useBusy();

  async function add(event: React.FormEvent) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    setSaved("");
    await run("add", async () => {
      const result = await capture(value);
      setTitle("");
      if (confirm) {
        setSaved(
          result === "sent" ? "Saved to Inbox." : "Saved on this device.",
        );
      }
    });
  }

  return (
    <div>
      <form onSubmit={add} className="flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What's on your mind?"
          aria-label="Capture"
          autoFocus={autoFocus}
          enterKeyHint="done"
          className={input}
        />
        <BusyButton busy={busy === "add"}>
          {busy === "add" ? "Adding" : "Add"}
        </BusyButton>
      </form>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
      {confirm ? (
        <p role="status" className="mt-2 text-xs text-muted empty:hidden">
          {saved}
        </p>
      ) : null}
    </div>
  );
}
