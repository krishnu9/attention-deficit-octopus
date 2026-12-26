"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Octopus } from "@/components/octopus";
import { BusyButton, ErrorText, btn, input, label } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { data, error: signInError } = await authClient.signIn.email({
      email,
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message ?? "Login failed");
      return;
    }
    // Signing in to connect an app: the auth client is already on its way there.
    if (data?.redirect) return;
    router.push("/today");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6 py-10">
      <Octopus className="h-24 w-24" />
      <h1 className="mt-5 font-display text-5xl font-bold tracking-tight">
        Inky
      </h1>
      <p className="mt-2 text-lg text-muted">
        Small steps. No guilt. Just show up.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block space-y-1">
          <span className={label}>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            autoFocus
            className={input}
          />
        </label>
        <label className="block space-y-1">
          <span className={label}>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className={input}
          />
        </label>
        <ErrorText>{error}</ErrorText>
        <BusyButton type="submit" busy={loading} className={`${btn} w-full`}>
          {loading ? "Signing in" : "Sign in"}
        </BusyButton>
      </form>
      <p className="mt-6 text-sm text-muted">
        Accounts are invite-only. Ask the owner for access.
      </p>
    </main>
  );
}
