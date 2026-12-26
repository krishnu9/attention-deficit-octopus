import { LONG_SPRINT_MINUTES } from "./sprints";

const MINUTE = 60_000;

/** This long after a countdown ends, it was probably forgotten, so the app asks. */
const FORGOTTEN_AFTER_MIN = 10;

export function countdown(
  sprint: { startedAt: string; plannedMin: number | null },
  now: number,
) {
  const start = new Date(sprint.startedAt).getTime();
  // The server clock can be slightly ahead of the device clock.
  const elapsed = Math.max(0, now - start);
  if (!sprint.plannedMin) {
    return {
      elapsed,
      remaining: null,
      fraction: 1,
      finished: false,
      forgotten: elapsed >= LONG_SPRINT_MINUTES * MINUTE,
      endsAt: null,
    };
  }
  const total = sprint.plannedMin * MINUTE;
  const remaining = Math.max(0, total - elapsed);
  return {
    elapsed,
    remaining,
    fraction: remaining / total,
    finished: remaining === 0,
    forgotten: elapsed > total + FORGOTTEN_AFTER_MIN * MINUTE,
    endsAt: new Date(start + total),
  };
}

/** Rounds a countdown up, so a new 5-minute timer reads 5:00 and ends on 0:00. */
export function clock(ms: number, round: "up" | "down" = "up") {
  const seconds = Math[round === "up" ? "ceil" : "floor"](ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours
    ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}`
    : `${minutes}:${pad(seconds % 60)}`;
}

export function duration(minutes: number) {
  const whole = Math.round(minutes);
  if (whole < 60) return `${whole} min`;
  const rest = whole % 60;
  return rest ? `${Math.floor(whole / 60)} h ${rest} min` : `${whole / 60} h`;
}
