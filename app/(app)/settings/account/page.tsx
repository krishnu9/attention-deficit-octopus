"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { InstallHint } from "@/components/install-hint";
import { useSignOut } from "@/components/nav";
import { BusyButton, Notice, Part, btnGhost, input } from "@/components/ui";

export default function AccountPage() {
  const { data: session } = authClient.useSession();
  const { signingOut, signOut } = useSignOut();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });

  useEffect(() => {
    // People who signed up with Google have no password to change.
    void authClient
      .listAccounts()
      .then(({ data }) =>
        setHasPassword(
          data?.some(({ providerId }) => providerId === "credential") ?? false,
        ),
      );
  }, []);

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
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
      setBusy(false);
    }
  }

  return (
    <div className="space-y-12">
      <div>
        <p className="text-xl font-medium">{session?.user.name}</p>
        <p className="break-words text-muted">{session?.user.email}</p>
        <InstallHint />
        <BusyButton
          className={`${btnGhost} mt-4`}
          busy={signingOut}
          onClick={signOut}
        >
          {signingOut ? "Signing out" : "Sign out"}
        </BusyButton>
      </div>

      {hasPassword ? (
        <Part title="Change password">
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
            <BusyButton className={btnGhost} busy={busy} type="submit">
              {busy ? "Changing" : "Change password"}
            </BusyButton>
          </form>
          <Notice>{message}</Notice>
        </Part>
      ) : null}
    </div>
  );
}
