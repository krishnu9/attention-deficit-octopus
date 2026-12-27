import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../db";
import {
  oauthAccessToken,
  oauthClient,
  oauthConsent,
  oauthRefreshToken,
  user,
} from "../db/schema";
import { WRITE_SCOPE } from "./config";

export type Connection = {
  clientId: string;
  name: string;
  host: string | null;
  canWrite: boolean;
  connectedAt: string;
};

/** Host of a client that identifies itself by URL. Unlike its name, this is verified. */
export function clientHost(clientId: string) {
  return URL.canParse(clientId) ? new URL(clientId).host : null;
}

export async function listConnections(userId: string): Promise<Connection[]> {
  const rows = await getDb()
    .select({
      clientId: oauthConsent.clientId,
      scopes: oauthConsent.scopes,
      createdAt: oauthConsent.createdAt,
      name: oauthClient.name,
    })
    .from(oauthConsent)
    .innerJoin(oauthClient, eq(oauthClient.clientId, oauthConsent.clientId))
    .where(eq(oauthConsent.userId, userId))
    .orderBy(desc(oauthConsent.createdAt));

  return rows.map((row) => ({
    clientId: row.clientId,
    name: row.name ?? clientHost(row.clientId) ?? "Connected app",
    host: clientHost(row.clientId),
    canWrite: row.scopes.includes(WRITE_SCOPE),
    connectedAt: row.createdAt.toISOString(),
  }));
}

/**
 * Access tokens are signed and stay valid for an hour. Checking the consent on
 * each request makes a disconnect, or a cut to read-only, work at once. So does
 * checking that the person still has access to Inky.
 */
export async function connectionScopes(
  userId: string,
  clientId: string,
  issuedAt: number,
): Promise<string[] | null> {
  const [row] = await getDb()
    .select({ scopes: oauthConsent.scopes, createdAt: oauthConsent.createdAt })
    .from(oauthConsent)
    .innerJoin(user, eq(user.id, oauthConsent.userId))
    .where(
      and(
        eq(user.access, "approved"),
        eq(oauthConsent.userId, userId),
        eq(oauthConsent.clientId, clientId),
      ),
    )
    .limit(1);
  // A token from before a disconnect must not come back to life on reconnect.
  if (!row || issuedAt < Math.floor(row.createdAt.getTime() / 1000)) return null;
  return row.scopes;
}

export async function disconnect(userId: string, clientId: string) {
  return getDb().transaction(async (tx) => {
    await tx
      .delete(oauthAccessToken)
      .where(
        and(
          eq(oauthAccessToken.userId, userId),
          eq(oauthAccessToken.clientId, clientId),
        ),
      );
    await tx
      .delete(oauthRefreshToken)
      .where(
        and(
          eq(oauthRefreshToken.userId, userId),
          eq(oauthRefreshToken.clientId, clientId),
        ),
      );
    const removed = await tx
      .delete(oauthConsent)
      .where(
        and(
          eq(oauthConsent.userId, userId),
          eq(oauthConsent.clientId, clientId),
        ),
      )
      .returning({ id: oauthConsent.id });
    return removed.length > 0;
  });
}
