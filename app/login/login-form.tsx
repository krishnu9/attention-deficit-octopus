"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { PROMISE, TAGLINE } from "@/lib/brand";
import { Octopus } from "@/components/octopus";
import { SignedOut } from "@/components/signed-out";
import {
  BusyButton,
  ErrorText,
  btn,
  btnGhost,
  input,
  label,
} from "@/components/ui";

/** Why Google sent the person back without signing them in. */
function ReturnedError() {
  const code = useSearchParams().get("error");
  if (!code) return null;
  return (
    <ErrorText>
      {code === "access_denied"
        ? "Google sign-in was cancelled."
        : "Google sign-in did not work. Please try again."}
    </ErrorText>
  );
}

export function LoginForm({ google }: { google: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function continueWithGoogle() {
    setLeaving(true);
    setError("");
    // Keeps a request to connect an app, so that a second try still works.
    const here = new URL(window.location.href);
    here.searchParams.delete("error");
    here.searchParams.delete("error_description");
    // On success the auth client sends the browser to Google.
    const { error: failed } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/today",
      errorCallbackURL: here.pathname + here.search,
    });
    if (failed) {
      setLeaving(false);
      setError("Google sign-in did not work. Please try again.");
    }
  }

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
    <SignedOut>
      <p className="flex items-center gap-2">
        <Octopus className="h-11 w-11" />
        <span className="display text-[1.75rem] leading-none">Inky</span>
      </p>
      <h1 className="display mt-7 text-5xl leading-none sm:text-6xl">
        {TAGLINE}
      </h1>
      <p className="mt-3 text-lg text-muted">{PROMISE}</p>
      {google ? (
        <>
          <BusyButton
            type="button"
            busy={leaving}
            onClick={continueWithGoogle}
            className={`${btnGhost} mt-8 w-full`}
          >
            {leaving ? null : <GoogleMark />}
            Continue with Google
          </BusyButton>
          <p className="mt-2 text-[0.9375rem]">
            New here? This also asks the owner for access.
          </p>
          {/* Its own boundary, so the rest of the page is still prerendered. */}
          <Suspense>
            <ReturnedError />
          </Suspense>
        </>
      ) : null}
      <form
        onSubmit={submit}
        className={`space-y-4 ${google ? "mt-6 border-t border-fg/30 pt-6" : "mt-8"}`}
      >
        <label className="block space-y-1.5">
          <span className={label}>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            autoFocus={!google}
            className={input}
          />
        </label>
        <label className="block space-y-1.5">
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
        <BusyButton
          type="submit"
          busy={loading}
          className={`${google ? btnGhost : btn} w-full`}
        >
          {loading ? "Signing in" : "Sign in"}
        </BusyButton>
      </form>
      {google ? null : (
        <p className="mt-6 text-[0.9375rem]">
          Accounts are invite-only. Ask the owner for access.
        </p>
      )}
      <p className="mt-6 flex gap-5 text-[0.9375rem]">
        <Link href="/" className="underline underline-offset-4">
          About Inky
        </Link>
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>
      </p>
    </SignedOut>
  );
}

/** Google's own mark. Its colours are fixed by Google, so they do not follow the theme. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
