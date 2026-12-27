"use client";

import { useState } from "react";
import useSWR from "swr";
import { Hint } from "@/components/hint";
import { Card, btnGhost, btnQuiet, sectionTitle } from "@/components/ui";
import type { Access, Person } from "@/lib/access";
import { authClient } from "@/lib/auth-client";
import { api, fetcher } from "@/lib/client";

/** Everyone with an account. Null for anyone but the owner. */
export function usePeople() {
  const { data, mutate } = useSWR<{ people: Person[] | null }>(
    "/api/people",
    fetcher,
  );
  return { people: data?.people ?? null, reload: mutate };
}

const done: Record<Access, string> = {
  approved: "can use Inky now",
  declined: "has no access",
  pending: "is waiting again",
};

/** Shown to the owner only. Waiting people come first. */
export function People() {
  const { people, reload } = usePeople();
  const { data: session } = authClient.useSession();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  if (!people) return null;

  const others = people.filter((person) => person.id !== session?.user.id);
  const waiting = others.filter((person) => person.access === "pending");
  const decided = others.filter((person) => person.access !== "pending");

  async function decide(person: Person, access: Access) {
    setBusy(person.id);
    setMessage("");
    try {
      await api("/api/people", {
        method: "PATCH",
        body: JSON.stringify({ id: person.id, access }),
      });
      setMessage(`${person.email} ${done[access]}.`);
    } catch {
      setMessage(`Could not change ${person.email}. Try again.`);
    } finally {
      await reload().catch(() => {});
      setBusy(null);
    }
  }

  const row = (person: Person, buttons: React.ReactNode) => (
    <li
      key={person.id}
      aria-busy={busy === person.id}
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border py-2 pl-4 pr-2"
    >
      <span className="min-w-0">
        <span className="block break-words">{person.name || person.email}</span>
        <span className="block break-words text-sm text-muted">
          {person.email}
          {person.access === "declined" ? " · No access" : ""}
        </span>
      </span>
      <span className="ml-auto flex shrink-0 gap-1">{buttons}</span>
    </li>
  );

  const button = (person: Person, access: Access, text: string) => (
    <button
      type="button"
      aria-label={`${text}: ${person.email}`}
      disabled={busy !== null}
      className={access === "approved" ? btnGhost : btnQuiet}
      onClick={() => decide(person, access)}
    >
      {text}
    </button>
  );

  return (
    <Card>
      <h2 className={`${sectionTitle} flex items-center`}>
        People <Hint k="people" />
      </h2>
      {waiting.length ? (
        <ul className="mt-3 space-y-2">
          {waiting.map((person) =>
            row(
              person,
              <>
                {button(person, "declined", "Decline")}
                {button(person, "approved", "Approve")}
              </>,
            ),
          )}
        </ul>
      ) : (
        <p className="mt-2 text-muted">Nobody is waiting for approval.</p>
      )}
      <p role="status" className="mt-2 break-words text-sm text-muted empty:hidden">
        {message}
      </p>
      {decided.length ? (
        <details className="mt-2">
          <summary className="py-2 font-semibold">Already decided</summary>
          <ul className="mt-1 space-y-2">
            {decided.map((person) =>
              row(
                person,
                person.access === "approved"
                  ? button(person, "declined", "Remove access")
                  : button(person, "approved", "Approve"),
              ),
            )}
          </ul>
        </details>
      ) : null}
    </Card>
  );
}
