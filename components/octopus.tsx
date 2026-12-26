export type Mood = "awake" | "sleepy" | "happy";

const eyes: Record<Mood, React.ReactNode> = {
  awake: (
    <>
      <circle cx="37" cy="41" r="5" />
      <circle cx="63" cy="41" r="5" />
    </>
  ),
  sleepy: <path d="M31 41c2.5 4 9.5 4 12 0M57 41c2.5 4 9.5 4 12 0" />,
  happy: <path d="M31 43c2.5-6 9.5-6 12 0M57 43c2.5-6 9.5-6 12 0" />,
};

/** Inky. Decorative, so the text beside it must say what matters. */
export function Octopus({
  mood = "awake",
  className = "h-10 w-10",
}: {
  mood?: Mood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <g
        className="stroke-accent"
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
      >
        <path d="M27 58c-2 12-6 17-17 17" />
        <path d="M37 62c0 14-3 24-13 27" />
        <path d="M50 62v28" />
        <path d="M63 62c0 14 3 24 13 27" />
        <path d="M73 58c2 12 6 17 17 17" />
      </g>
      <path
        className="fill-accent"
        d="M50 8c17 0 29 12 29 29 0 9-3 15-3 22 0 6-5 9-11 9H35c-6 0-11-3-11-9 0-7-3-13-3-22C21 20 33 8 50 8Z"
      />
      <g
        className={
          mood === "awake" ? "fill-accent-fg" : "fill-none stroke-accent-fg"
        }
        strokeWidth="4"
        strokeLinecap="round"
      >
        {eyes[mood]}
      </g>
    </svg>
  );
}
