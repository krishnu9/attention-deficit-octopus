"use client";

import { useRef, useState } from "react";
import useSWR from "swr";
import { api, fetcher, type Task } from "@/lib/client";

/** Inbox tasks, with saves that show at once and never block another field. */
export function useTasks() {
  const open = useSWR<Task[]>("/api/v1/tasks?status=open", fetcher);
  const someday = useSWR<Task[]>("/api/v1/tasks?status=someday", fetcher);
  const [error, setError] = useState("");
  const saving = useRef(0);

  function refresh() {
    open.mutate();
    someday.mutate();
  }

  function editLists(edit: (list: Task[]) => Task[]) {
    open.mutate((list) => list && edit(list), false);
    someday.mutate((list) => list && edit(list), false);
  }

  async function send(path: string, init: RequestInit) {
    // A new round of saves clears the last error. Overlapping saves keep it.
    if (saving.current === 0) setError("");
    saving.current += 1;
    try {
      await api(path, init);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
      return false;
    } finally {
      saving.current -= 1;
      // Reloading mid-save would briefly show old values in other fields.
      if (saving.current === 0) refresh();
    }
  }

  function save(id: string, patch: Partial<Task>) {
    editLists((list) =>
      list.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );
    return send(`/api/v1/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }

  function remove(id: string) {
    editLists((list) => list.filter((task) => task.id !== id));
    return send(`/api/v1/tasks/${id}`, { method: "DELETE" });
  }

  const all = [...(open.data ?? []), ...(someday.data ?? [])];
  return {
    inbox: all.filter((task) => task.status === "inbox"),
    active: all.filter((task) => task.status === "active"),
    someday: all.filter((task) => task.status === "someday"),
    isLoading: open.isLoading,
    loadError: open.error ?? someday.error,
    error,
    refresh,
    save,
    remove,
  };
}
