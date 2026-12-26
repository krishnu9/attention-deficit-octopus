/**
 * Captures made without a connection, kept on this device until they can be sent.
 * Each entry records its owner so one account never sends another's captures.
 */
export type PendingCapture = { id: string; userId: string; title: string };

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const CAPTURES_KEY = "inky.captures";
const USER_KEY = "inky.user";
export const CAPTURES_CHANGED = "inky:captures";

export function parseCaptures(raw: string | null): PendingCapture[] {
  if (!raw) return [];
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function readRaw(store: Store) {
  return store.getItem(CAPTURES_KEY);
}

function write(store: Store, list: PendingCapture[]) {
  if (list.length) store.setItem(CAPTURES_KEY, JSON.stringify(list));
  else store.removeItem(CAPTURES_KEY);
}

/** The session cannot be fetched offline, so the last signed-in user is remembered. */
export function rememberUser(store: Store, userId: string | null) {
  if (userId) store.setItem(USER_KEY, userId);
  else store.removeItem(USER_KEY);
}

export function rememberedUser(store: Store) {
  return store.getItem(USER_KEY);
}

/** Returns false when no signed-in user is known, so the caller can report it. */
export function enqueue(store: Store, id: string, title: string) {
  const userId = rememberedUser(store);
  if (!userId) return false;
  write(store, [...parseCaptures(readRaw(store)), { id, userId, title }]);
  return true;
}

/** Sends in order and stops at the first failure. Unsent captures stay queued. */
export async function flush(
  store: Store,
  userId: string,
  send: (title: string) => Promise<unknown>,
) {
  let sent = 0;
  for (const item of parseCaptures(readRaw(store))) {
    if (item.userId !== userId) continue;
    try {
      await send(item.title);
    } catch {
      break;
    }
    // Read again: a new capture may have been queued while this one was sending.
    write(
      store,
      parseCaptures(readRaw(store)).filter(({ id }) => id !== item.id),
    );
    sent += 1;
  }
  return sent;
}
