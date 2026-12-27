import { verifyOAuthQueryParams } from "@better-auth/oauth-provider";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect as redirectTo } from "next/navigation";
import { Suspense } from "react";
import { Octopus } from "@/components/octopus";
import { Skeleton, pageTitle } from "@/components/ui";
import { auth } from "@/lib/auth";
import { WRITE_SCOPE } from "@/lib/mcp/config";
import { clientHost } from "@/lib/mcp/connections";
import { ConsentForm } from "./consent-form";

export const metadata: Metadata = { title: "Connect an app · Inky" };

type Search = Promise<Record<string, string | string[] | undefined>>;

/** The authorization request, or null when it was changed or has expired. */
async function verifiedRequest(search: Awaited<Search>) {
  const all = Object.entries(search).flatMap(([key, value]) =>
    [value ?? []].flat().map((item) => [key, item] as [string, string]),
  );
  const named = all.filter(([key]) => key === "ba_param").map(([, v]) => v);
  const signed = new Set(["sig", "ba_param", ...named]);
  const query = new URLSearchParams(all.filter(([key]) => signed.has(key)));
  const { secret } = await auth.$context;
  return (await verifyOAuthQueryParams(query.toString(), secret))
    ? query
    : null;
}

async function Consent({ search }: { search: Search }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session && session.user.access !== "approved") redirectTo("/pending");

  const request = await verifiedRequest(await search);
  const clientId = request?.get("client_id");
  const client = clientId
    ? await auth.api
        .getOAuthClientPublic({
          query: { client_id: clientId },
          headers: await headers(),
        })
        .catch(() => null)
    : null;

  if (!request || !clientId || !client) {
    return (
      <>
        <h1 className={pageTitle}>This link has expired</h1>
        <p className="mt-2 text-muted">
          Nothing was connected. Go back to the app and press Connect again.
        </p>
        <Link href="/today" className="mt-6 font-semibold text-accent underline underline-offset-4">
          Open Inky
        </Link>
      </>
    );
  }

  const redirect = request.get("redirect_uri") ?? "";
  return (
    <ConsentForm
      name={client.client_name ?? "An app"}
      host={clientHost(clientId)}
      returnsTo={
        /^https?:/.test(redirect) ? new URL(redirect).host : redirect
      }
      scopes={(request.get("scope") ?? "").split(" ").filter(Boolean)}
      asksToWrite={(request.get("scope") ?? "").split(" ").includes(WRITE_SCOPE)}
    />
  );
}

export default function ConsentPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6 py-10">
      <Octopus className="mb-5 h-20 w-20 shrink-0" />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <Consent search={searchParams} />
      </Suspense>
    </main>
  );
}
