export type Mood = "awake" | "sleepy" | "happy";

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
      <path
        className="fill-fg"
        d="M57 8c22-2 37 14 36 35-1 11-4 17-5 25-1 9-8 14-18 14H47c-10 0-15-6-16-15-1-8-6-13-7-23C22 23 36 10 57 8Z"
      />
      <g
        className={mood === "awake" ? "fill-paper" : "fill-none stroke-paper"}
        strokeWidth="4.5"
        strokeLinecap="round"
      >
        {eyes[mood]}
      </g>
      {mood === "awake" ? (
        <g className="fill-fg">
          <circle cx="50" cy="48" r="4" />
          <circle cx="75.5" cy="46" r="3" />
        </g>
      ) : null}
    </svg>
  );
}
