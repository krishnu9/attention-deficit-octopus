import { auth } from "./auth";
import { hasAccess } from "./people";

/** The signed-in person, or null when they are not approved. */
export async function sessionUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.access === "approved" ? session.user : null;
}

/**
 * Resolves the acting user from either:
 *  - a per-user agent API key: `Authorization: Bearer <key>`
 *  - the dashboard session cookie
 * Null as well for someone who is not approved.
 */
export async function getUserId(request: Request): Promise<string | null> {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    const key = header.slice(7).trim();
    if (!key) return null;
    const result = await auth.api.verifyApiKey({ body: { key } });
    const owner = result.valid
      ? (result.key as { referenceId?: string; userId?: string } | null)
      : null;
    const userId = owner?.referenceId ?? owner?.userId;
    return userId && (await hasAccess(userId)) ? userId : null;
  }

  return (await sessionUser(request))?.id ?? null;
}

export function unauthorized() {
  return Response.json({ error: "unauthorized" }, { status: 401 });
}

export function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}
