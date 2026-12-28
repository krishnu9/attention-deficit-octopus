import type { CSSProperties, ReactNode } from "react";
import { Afloat, type Mood } from "@/components/octopus";

/** Sets how full a tank is, from 0 to 1. See .tank in globals.css. */
export const level = (value: number) =>
  ({ "--level": value.toFixed(4) }) as CSSProperties;

/** Leaves room above the longest choice for Inky to float in. */
const FULL_MIN = 32;

/**
 * Choose how long, by how much ink there is. The marks are to scale: 25 minutes
 * is five times as deep as 5. Focus then drains what was poured here.
 */
export function MinutesWell({
  lengths,
  minutes,
  mood,
  onChange,
  className = "",
}: {
  /** From short to long. */
  lengths: number[];
  minutes: number;
  mood?: Mood;
  onChange: (minutes: number) => void;
  className?: string;
}) {
  return (
    <div
      className={`tank relative rounded-[1.25rem] ${className}`}
      style={level(minutes / FULL_MIN)}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[1.25rem] bg-wash">
        <div className="ink-layer" />
      </div>
      <div className="floating pointer-events-none right-[8%] w-[42%] max-w-44">
        <Afloat mood={mood} className="w-full" />
      </div>
      {lengths.map((length, index) => {
        const chosen = length === minutes;
        const below = lengths[index - 1] ?? 0;
        return (
          <button
            key={length}
            type="button"
            aria-pressed={chosen}
            onClick={() => onChange(length)}
            style={{
              bottom: `${(below / FULL_MIN) * 100}%`,
              height: `${((length - below) / FULL_MIN) * 100}%`,
            }}
            className={`group absolute inset-x-0 flex items-start px-5 text-left transition-colors duration-300 focus-visible:-outline-offset-4 sm:px-6 ${
              length <= minutes
                ? "text-ink-fg focus-visible:outline-ink-fg"
                : "text-fg"
            } ${index === 0 ? "rounded-b-[1.25rem] pt-1.5 sm:pt-2.5" : "pt-2.5"}`}
          >
            <span
              className={`flex items-baseline gap-1.5 underline-offset-4 ${chosen ? "" : "group-hover:underline"}`}
            >
              <span className="display text-3xl leading-none tabular-nums sm:text-4xl">
                {length}
              </span>
              <span className={chosen ? "font-semibold" : ""}>min</span>
            </span>
            {length > minutes ? (
              <span className="absolute inset-x-5 top-0 h-px bg-rule sm:inset-x-6" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Ink across the foot of a page, with Inky in it. */
export function Pool({
  mood,
  children,
  className = "h-28 sm:h-44",
}: {
  mood?: Mood;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`tank relative ${className}`} style={level(0.8)}>
      <div className="floating pointer-events-none right-[6%] w-44 sm:w-80 lg:right-[10%] lg:w-[30rem]">
        <Afloat mood={mood} className="w-full" />
      </div>
      <div className="ink-layer" />
      <div className="relative text-ink-fg">{children}</div>
    </div>
  );
}
