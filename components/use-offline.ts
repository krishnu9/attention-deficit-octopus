"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { mutate } from "swr";
import { api } from "@/lib/client";
import { authClient } from "@/lib/auth-client";
import {
  CAPTURES_CHANGED,
  enqueue,
  flush,
  parseCaptures,
  readRaw,
  rememberUser,
  rememberedUser,
} from "@/lib/capture-queue";

function subscribeOnline(notify: () => void) {
  window.addEventListener("online", notify);
  window.addEventListener("offline", notify);
  return () => {
    window.removeEventListener("online", notify);
    window.removeEventListener("offline", notify);
  };
}

export function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

function subscribeCaptures(notify: () => void) {
  window.addEventListener(CAPTURES_CHANGED, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(CAPTURES_CHANGED, notify);
    window.removeEventListener("storage", notify);
  };
}

const capturesChanged = () => window.dispatchEvent(new Event(CAPTURES_CHANGED));

export function usePendingCaptures() {
  const raw = useSyncExternalStore(
    subscribeCaptures,
    () => readRaw(localStorage),
    () => null,
  );
  return useMemo(() => {
    const list = parseCaptures(raw);
    if (!list.length) return list;
    const userId = rememberedUser(localStorage);
    return list.filter((item) => item.userId === userId);
  }, [raw]);
}

function postCapture(title: string) {
  return api("/api/v1/tasks", {
    method: "POST",
    body: JSON.stringify({ title, status: "inbox", createdBy: "human" }),
  });
}

function refreshTasks() {
  return mutate(
    (key) => typeof key === "string" && key.startsWith("/api/v1/tasks"),
  );
}

/** Saves to the inbox, or to this device when the server cannot be reached. */
export async function capture(title: string): Promise<"sent" | "queued"> {
  try {
    await postCapture(title);
  } catch (caught) {
    // fetch() rejects with TypeError only when no response arrived.
    if (!(caught instanceof TypeError)) throw caught;
    if (!enqueue(localStorage, crypto.randomUUID(), title)) throw caught;
    capturesChanged();
    return "queued";
  }
  void refreshTasks();
  return "sent";
}

async function sendPending(userId: string) {
  const run = async () => {
    const sent = await flush(localStorage, userId, postCapture);
    if (sent) {
      capturesChanged();
      void refreshTasks();
    }
  };
  // The lock stops two open tabs from sending the same capture twice.
  if (navigator.locks) await navigator.locks.request("inky-captures", run);
  else await run();
}

/** Registers the service worker and sends queued captures when possible. */
export function useOfflineSync() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    // The version gives each deploy its own cache. See public/sw.js.
    const version = process.env.NEXT_PUBLIC_APP_VERSION ?? "local";
    navigator.serviceWorker
      .register(`/sw.js?v=${version}`, { updateViaCache: "none" })
      .catch(() => {
        // The app still works online without it.
      });
  }, []);

  useEffect(() => {
    if (!userId) return;
    rememberUser(localStorage, userId);
    capturesChanged();

    const send = () => void sendPending(userId);
    const onVisible = () => {
      if (document.visibilityState === "visible") send();
    };
    send();
    window.addEventListener("online", send);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("online", send);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId]);
}
