"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { BusyButton, Notice, btnGhost, input, label } from "@/components/ui";

export default function CalendarPage() {
  const { data: session } = authClient.useSession();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  async function saveCalendar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy("calendar");
    try {
      const { error } = await authClient.updateUser({
        calendarId: String(form.get("calendarId") ?? ""),
        timezone: String(form.get("timezone") ?? ""),
        highlightTime: String(form.get("highlightTime") ?? ""),
        microTime: String(form.get("microTime") ?? ""),
        dueTime: String(form.get("dueTime") ?? ""),
      });
      setMessage(
        error
          ? (error.message ?? "Could not save")
          : "Calendar settings saved.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function testCalendar() {
    setBusy("test");
    setMessage("Testing…");
    try {
      const response = await fetch("/api/v1/calendar/health");
      const data = await response.json();
      if (data.configured === false) {
        setMessage("Add GOOGLE_SERVICE_ACCOUNT_JSON in Vercel first.");
      } else if (data.ok) {
        setMessage("Test event created and removed. Check your calendar.");
      } else if (data.error) {
        setMessage(`Calendar error: ${data.error}`);
      } else {
        setMessage(
          "Calendar not configured. Add a calendar ID and save it first.",
        );
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <form
        key={session?.user?.id ?? "loading"}
        onSubmit={saveCalendar}
        className="max-w-2xl space-y-4"
      >
        <label className="block">
          <span className={label}>Calendar ID</span>
          <input
            name="calendarId"
            defaultValue={session?.user?.calendarId ?? ""}
            placeholder="you@gmail.com"
            className={`${input} mt-1`}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={label}>Timezone</span>
            <input
              name="timezone"
              defaultValue={session?.user?.timezone ?? "Asia/Kolkata"}
              className={`${input} mt-1`}
            />
          </label>
          <label className="block">
            <span className={label}>Highlight time</span>
            <input
              type="time"
              name="highlightTime"
              defaultValue={session?.user?.highlightTime ?? "09:00"}
              className={`${input} mt-1`}
            />
          </label>
          <label className="block">
            <span className={label}>Micro time</span>
            <input
              type="time"
              name="microTime"
              defaultValue={session?.user?.microTime ?? "20:00"}
              className={`${input} mt-1`}
            />
          </label>
          <label className="block">
            <span className={label}>Due task time</span>
            <input
              type="time"
              name="dueTime"
              defaultValue={session?.user?.dueTime ?? "09:00"}
              className={`${input} mt-1`}
            />
          </label>
        </div>
        <div className="flex gap-3 pt-1">
          <BusyButton busy={busy === "calendar"} type="submit">
            {busy === "calendar" ? "Saving" : "Save"}
          </BusyButton>
          <BusyButton
            className={btnGhost}
            busy={busy === "test"}
            type="button"
            onClick={testCalendar}
          >
            {busy === "test" ? "Testing" : "Test calendar"}
          </BusyButton>
        </div>
      </form>
      <Notice>{message}</Notice>
    </>
  );
}
