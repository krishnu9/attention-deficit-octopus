"use client";

import { useState } from "react";
import { input } from "@/components/ui";

/**
 * A field that saves when you leave it. It stays editable while saving, and it
 * keeps your text if the save fails.
 */
export function SavedInput({
  value,
  onSave,
  required = false,
  className = input,
  ...props
}: Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "onBlur"
> & {
  value: string;
  /** Resolves to true when the value was saved. */
  onSave: (value: string) => Promise<boolean>;
}) {
  // null means "not edited", so the field follows the stored value.
  const [draft, setDraft] = useState<string | null>(null);

  async function commit() {
    if (draft === null) return;
    const next = draft.trim();
    if (next === value || (required && !next)) {
      setDraft(null);
      return;
    }
    if (await onSave(next)) {
      // Leave anything typed since this save started.
      setDraft((current) => (current === draft ? null : current));
    }
  }

  return (
    <input
      {...props}
      className={className}
      value={draft ?? value}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
    />
  );
}

/** Turns field text into whole minutes. Empty means no value. */
export function toMinutes(text: string) {
  return text ? Math.max(0, Math.round(Number(text))) : null;
}
