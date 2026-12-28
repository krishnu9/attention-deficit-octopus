export type Mood = "awake" | "sleepy" | "happy";

const HEAD =
  "M57 8c22-2 37 14 36 35-1 11-4 17-5 25-1 9-8 14-18 14H47c-10 0-15-6-16-15-1-8-6-13-7-23C22 23 36 10 57 8Z";

const eyes: Record<Mood, React.ReactNode> = {
  awake: (
    <>
      <circle cx="48" cy="47" r="8.5" />
      <circle cx="74" cy="45" r="6.5" />
    </>
  ),
  sleepy: <path d="M39 47c4 5 13 5 17 0M68 45c3 4 10 4 13 0" />,
  happy: <path d="M39 49c3-8 14-8 17 0M68 47c2-6 11-6 13 0" />,
};

function Face({
  mood,
  afloat = false,
}: {
  mood: Mood;
  /** Part of the ink, so it takes the ink's colours instead of the text's. */
  afloat?: boolean;
}) {
  const light = afloat ? "fill-ink-fg" : "fill-paper";
  const line = afloat ? "stroke-ink-fg" : "stroke-paper";
  return (
    <>
      <g
        className={mood === "awake" ? light : `fill-none ${line}`}
        strokeWidth="4.5"
        strokeLinecap="round"
      >
        {eyes[mood]}
      </g>
      {mood === "awake" ? (
        <g className={afloat ? "fill-ink" : "fill-fg"}>
          <circle cx="50" cy="48" r="4" />
          <circle cx="75.5" cy="46" r="3" />
        </g>
      ) : null}
    </>
  );
}

/** Inky, cut from ink. Decorative, so the text beside it must say what matters. */
export function Octopus({
  mood = "awake",
  className = "h-10 w-10",
}: {
  mood?: Mood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <g
        className="stroke-fg"
        fill="none"
        strokeWidth="11"
        strokeLinecap="round"
      >
        <path d="M35 66c-3 13-10 18-17 15-7-3-6-12 1-12" />
        <path d="M43 74c0 16-8 27-20 28" />
        <path d="M55 76c-1 14-3 24-10 33" />
        <path d="M67 76c1 13 1 23 9 32" />
        <path d="M78 73c4 13 11 20 24 18" />
        <path d="M84 63c5 9 12 11 17 7 5-4 2-11-4-9" />
      </g>
      <path className="fill-fg" d={HEAD} />
      <Face mood={mood} />
    </svg>
  );
}

/**
 * Inky afloat: the head and two arms, with the rest under the surface. The foot
 * of the drawing is the waterline. Use it only where it touches ink.
 */
export function Afloat({
  mood = "awake",
  className = "w-28",
}: {
  mood?: Mood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 164 80" aria-hidden="true" className={className}>
      <g
        className="stroke-ink"
        fill="none"
        strokeWidth="9.5"
        strokeLinecap="round"
      >
        <path d="M36 90C18 86 6 74 6 56c0-16 25-17 25-1 0 11-14 11-13 1" />
        <path d="M120 90c14-3 17-13 16-25-1-16 23-18 23-3 0 10-13 10-12 1" />
      </g>
      <g transform="translate(22 11)">
        <path className="fill-ink" d={HEAD} />
        <Face mood={mood} afloat />
      </g>
    </svg>
  );
}
