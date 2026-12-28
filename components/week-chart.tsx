"use client";

import { duration } from "@/lib/countdown";
import { Afloat } from "@/components/octopus";
import { dateWords } from "@/components/use-today";
import { level } from "@/components/well";

/** A short week still looks like something was poured. */
const SMALLEST_SCALE = 45;
/** Leaves room above the fullest day for its figure and for Inky. */
const HEADROOM = 1.45;

/** Focus for each day, as ink in seven wells on one scale. Inky is on today. */
export function WeekChart({
  days,
  today,
}: {
  days: { date: string; minutes: number }[];
  today: string;
}) {
  const scale =
    Math.max(SMALLEST_SCALE, ...days.map((day) => day.minutes)) * HEADROOM;
  return (
    <ol
      aria-label="Focus each day"
      className="grid h-72 grid-cols-7 gap-1.5 sm:h-96 sm:gap-3"
    >
      {days.map(({ date, minutes }) => {
        const now = date === today;
        return (
          <li key={date} className="flex min-w-0 flex-col gap-2 text-center">
            <div
              className="tank relative flex-1"
              style={level(minutes / scale)}
            >
              <div className="absolute inset-0 overflow-hidden rounded-xl bg-wash">
                {minutes ? <div className="ink-layer" /> : null}
              </div>
              <div
                className={`floating inset-x-0 flex flex-col items-center [--dip:-0.25rem] ${now ? "sm:[--dip:0.2rem]" : ""}`}
              >
                {/* No figure on an empty day. A zero would read as a mark. */}
                {minutes ? (
                  <span className="mb-1 text-[0.8125rem] font-semibold leading-tight tabular-nums sm:text-base">
                    {duration(minutes)}
                  </span>
                ) : (
                  <span className="sr-only">
                    {date > today ? "Still to come" : "No timers"}
                  </span>
                )}
                {now && minutes ? (
                  <Afloat
                    mood="happy"
                    className="w-[86%] max-w-24 max-sm:hidden"
                  />
                ) : null}
              </div>
            </div>
            <span
              // The home page is prerendered, in a language that may not be theirs.
              suppressHydrationWarning
              className={`text-[0.9375rem] sm:text-base ${now ? "font-bold" : "text-muted"}`}
            >
              {dateWords(date, { weekday: "short" })}
              {now ? <span className="sr-only">, today</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
