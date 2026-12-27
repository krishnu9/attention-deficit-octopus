"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { TOUR_KEY, TOUR_START } from "@/lib/tour";
import { ConnectedApps } from "@/components/connected-apps";
import { Hint } from "@/components/hint";
import { InstallHint } from "@/components/install-hint";
import { useSignOut } from "@/components/nav";
import { People } from "@/components/people";
import { ThemeChoices } from "@/components/theme";
import {
  Below,
  BusyButton,
  PageHeader,
  Section,
  Skeleton,
  btnGhost,
  btnQuiet,
  input,
  label,
} from "@/components/ui";
import { useStored } from "@/components/use-stored";

type ApiKey = {
  id: string;
  name: string | null;
  start: string | null;
  createdAt: string | Date;
};

export default function SettingsPage() {
  const router = useRouter();
  const [, setTour] = useStored(TOUR_KEY);
  const { data: session } = authClient.useSession();
  const { signingOut, signOut } = useSignOut();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKey, setNewKey] = useState("");
  const [keyName, setKeyName] = useState("agents");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [loadingKeys, setLoadingKeys] = useState(true);
  const [hasPassword, setHasPassword] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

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
    // People who signed up with Google have no password to change.
    void authClient
      .listAccounts()
      .then(({ data }) =>
        setHasPassword(
          data?.some(({ providerId }) => providerId === "credential") ?? false,
        ),
      );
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
    try {
      await authClient.apiKey.delete({ keyId: id });
      await loadKeys();
    } finally {
      setBusy(null);
    }
  }

  async function saveCalendar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy("calendar");
    try {
      const { error } = await authClient.updateUser({
        calendarId: String(form.get("calendarId") ?? ""),
        timezone: String(form.get("timezone") ?? ""),
        highlightTime: String(form.get("highlightTime") ?? ""),
        microTime: String(form.get("microTime") ?? ""),
        dueTime: String(form.get("dueTime") ?? ""),
      });
      setMessage(
        error
          ? (error.message ?? "Could not save")
          : "Calendar settings saved.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function testCalendar() {
    setBusy("test");
    setMessage("Testing…");
    try {
      const response = await fetch("/api/v1/calendar/health");
      const data = await response.json();
      if (data.configured === false) {
        setMessage("Add GOOGLE_SERVICE_ACCOUNT_JSON in Vercel first.");
      } else if (data.ok) {
        setMessage("Test event created and removed. Check your calendar.");
      } else if (data.error) {
        setMessage(`Calendar error: ${data.error}`);
      } else {
        setMessage("Calendar not configured. Set a calendar ID below.");
      }
    } finally {
      setBusy(null);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy("password");
    try {
      const { error } = await authClient.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setMessage(
        error
          ? (error.message ?? "Could not change password")
          : "Password changed.",
      );
      setPasswords({ currentPassword: "", newPassword: "" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader title="Settings" hint={<Hint k="settings" />} />

      <Below>
        {message ? (
          <p
            role="status"
            aria-live="polite"
            className="sheet rounded-[0.625rem] px-4 py-3 font-medium"
          >
            {message}
          </p>
        ) : null}

        <Section title="Account">
          <p className="text-xl font-medium">{session?.user?.name}</p>
          <p className="text-muted">{session?.user?.email}</p>
          <InstallHint />
          <BusyButton
            className={`${btnGhost} mt-4`}
            busy={signingOut}
            onClick={signOut}
          >
            {signingOut ? "Signing out" : "Sign out"}
          </BusyButton>
        </Section>

        <Section title="Colours">
          <p className="mb-4 text-muted">
            Kept on this device. The page still changes with your energy.
          </p>
          <ThemeChoices />
        </Section>

        <People />

        <Section title="Tour">
          <p className="text-muted">
            Five short steps through how Inky works. Skip any you like.
          </p>
          <button
            className={`${btnGhost} mt-4`}
            onClick={() => {
              setTour(TOUR_START);
              router.push("/today");
            }}
          >
            Show me around
          </button>
        </Section>

        <ConnectedApps />

        <Section title="Agent API keys" hint={<Hint k="agentKeys" />}>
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
        </Section>

        <Section title="Calendar" hint={<Hint k="calendar" />}>
          <form
            key={session?.user?.id ?? "loading"}
            onSubmit={saveCalendar}
            className="max-w-2xl space-y-4"
          >
            <label className="block">
              <span className={label}>Calendar ID</span>
              <input
                name="calendarId"
                defaultValue={session?.user?.calendarId ?? ""}
                placeholder="you@gmail.com"
                className={`${input} mt-1`}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={label}>Timezone</span>
                <input
                  name="timezone"
                  defaultValue={session?.user?.timezone ?? "Asia/Kolkata"}
                  className={`${input} mt-1`}
                />
              </label>
              <label className="block">
                <span className={label}>Highlight time</span>
                <input
                  type="time"
                  name="highlightTime"
                  defaultValue={session?.user?.highlightTime ?? "09:00"}
                  className={`${input} mt-1`}
                />
              </label>
              <label className="block">
                <span className={label}>Micro time</span>
                <input
                  type="time"
                  name="microTime"
                  defaultValue={session?.user?.microTime ?? "20:00"}
                  className={`${input} mt-1`}
                />
              </label>
              <label className="block">
                <span className={label}>Due task time</span>
                <input
                  type="time"
                  name="dueTime"
                  defaultValue={session?.user?.dueTime ?? "09:00"}
                  className={`${input} mt-1`}
                />
              </label>
            </div>
            <div className="flex gap-3 pt-1">
              <BusyButton busy={busy === "calendar"} type="submit">
                {busy === "calendar" ? "Saving" : "Save"}
              </BusyButton>
              <BusyButton
                className={btnGhost}
                busy={busy === "test"}
                type="button"
                onClick={testCalendar}
              >
                {busy === "test" ? "Testing" : "Test calendar"}
              </BusyButton>
            </div>
          </form>
        </Section>

        {hasPassword ? (
          <Section title="Change password">
            <form onSubmit={changePassword} className="max-w-md space-y-3">
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(event) =>
                  setPasswords({
                    ...passwords,
                    currentPassword: event.target.value,
                  })
                }
                placeholder="Current password"
                aria-label="Current password"
                autoComplete="current-password"
                className={input}
              />
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(event) =>
                  setPasswords({
                    ...passwords,
                    newPassword: event.target.value,
                  })
                }
                placeholder="New password"
                aria-label="New password"
                autoComplete="new-password"
                className={input}
              />
              <BusyButton
                className={btnGhost}
                busy={busy === "password"}
                type="submit"
              >
                {busy === "password" ? "Changing" : "Change password"}
              </BusyButton>
            </form>
          </Section>
        ) : null}
      </Below>
    </>
  );
}
