"use client";

import { useState } from "react";
import useSWR from "swr";
import { Skeleton, btnGhost, btnQuiet } from "@/components/ui";
import type { Access, Person } from "@/lib/access";
import { authClient } from "@/lib/auth-client";
import { api, fetcher } from "@/lib/client";

/** Everyone with an account. Null for anyone but the owner. */
export function usePeople() {
  const { data, error, mutate } = useSWR<{ people: Person[] | null }>(
    "/api/people",
    fetcher,
  );
  const people = data?.people ?? null;
  return {
    people,
    loading: !data && !error,
    waiting: people?.some((person) => person.access === "pending") ?? false,
    reload: mutate,
  };
}

const done: Record<Access, string> = {
  approved: "can use Inky now",
  declined: "has no access",
  pending: "is waiting again",
};

/** Shown to the owner only. Waiting people come first. */
export function People() {
  const { people, loading, reload } = usePeople();
  const { data: session } = authClient.useSession();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  if (loading) return <Skeleton className="h-11 w-full" />;
  if (!people) {
    return <p className="text-muted">Only the owner can see this.</p>;
  }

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
      className="flex flex-wrap items-center justify-between gap-2 py-2"
    >
      <span className="min-w-0">
        <span className="block break-words">{person.name || person.email}</span>
        <span className="block break-words text-[0.9375rem] text-muted">
          {person.email}
          {person.access === "declined" ? " (no access)" : ""}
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
    <>
      {waiting.length ? (
        <ul className="-mt-2 divide-y divide-rule">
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
        <p className="text-muted">Nobody is waiting for approval.</p>
      )}
      <p
        role="status"
        className="mt-2 break-words text-[0.9375rem] text-muted empty:hidden"
      >
        {message}
      </p>
      {decided.length ? (
        <details className="mt-2">
          <summary className="py-2 font-semibold">Already decided</summary>
          <ul className="divide-y divide-rule">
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
    </>
  );
}
