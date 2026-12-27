import { eq } from "drizzle-orm";
import type { Access, Person } from "./access";
import { getDb } from "./db";
import { user } from "./db/schema";

export async function hasAccess(userId: string) {
  const [row] = await getDb()
    .select({ access: user.access })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return row?.access === "approved";
}

export async function listPeople(): Promise<Person[]> {
  const rows = await getDb()
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      access: user.access,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(user.createdAt);
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/** Takes effect on the person's next request, because every request reads it. */
export async function setAccess(userId: string, access: Access) {
  const changed = await getDb()
    .update(user)
    .set({ access })
    .where(eq(user.id, userId))
    .returning({ id: user.id });
  return changed.length > 0;
}
