"use client";

import Link from "next/link";
import { useState } from "react";
import type { DayContext, DailyPlan, Task } from "@/lib/client";
import { scoreTasks } from "@/lib/statistics";
import { Hint } from "@/components/hint";
import { Octopus } from "@/components/octopus";
import {
  BusyButton,
  btn,
  btnGhost,
  btnQuiet,
  input,
} from "@/components/ui";
import { dateWords } from "@/components/use-today";

const LIST_LIMIT = 7;

export const stage = "rounded-3xl bg-tint p-6 sm:p-10";
export const stageTitle =
  "font-display text-3xl font-bold leading-tight tracking-tight text-balance sm:text-5xl";

export function CarryOver({
  carryover,
  busy,
  onKeep,
  onShrink,
  onLetGo,
  onSkip,
}: {
  carryover: NonNullable<DayContext["carryover"]>;
  busy: string | null;
  onKeep: () => void;
  onShrink: () => void;
  onLetGo: () => void;
  onSkip: () => void;
}) {
  return (
    <section className={stage}>
      <p className="font-semibold">
        From {dateWords(carryover.date, { weekday: "long" })}, still open:
      </p>
      <h2 className={`${stageTitle} mt-2`}>{carryover.task.title}</h2>
      <div className="mt-8 flex flex-wrap gap-2">
        <BusyButton busy={busy === "keep"} onClick={onKeep}>
          Keep it for today
        </BusyButton>
        <BusyButton
          className={btnGhost}
          busy={busy === "shrink"}
          onClick={onShrink}
        >
          Start smaller
        </BusyButton>
        <BusyButton
          className={btnGhost}
          busy={busy === "let-go"}
          onClick={onLetGo}
        >
          Let it go
        </BusyButton>
        <button className={btnQuiet} onClick={onSkip}>
          Pick something else
        </button>
      </div>
      <p className="mt-4 text-sm">
        Letting go moves it to Someday. You can bring it back any time.
      </p>
    </section>
  );
}

const energies = [
  { value: "low", name: "Low", detail: "Running on fumes", mood: "sleepy" },
  { value: "med", name: "Medium", detail: "Steady enough", mood: "awake" },
  { value: "high", name: "High", detail: "Raring to go", mood: "happy" },
] as const;

export function EnergyChoices({
  chosen,
  disabled,
  onPick,
}: {
  /** Set only where the choice stays on screen after it is made. */
  chosen?: DailyPlan["energy"];
  disabled?: boolean;
  onPick: (energy: NonNullable<DailyPlan["energy"]>) => void;
}) {
  return (
    <div className="mt-7 grid gap-3 sm:grid-cols-3">
      {energies.map(({ value, name, detail, mood }) => (
        <button
          key={value}
          disabled={disabled}
          aria-pressed={chosen === undefined ? undefined : chosen === value}
          onClick={() => onPick(value)}
          // Each button previews the colour that Inky will turn.
          style={
            {
              "--hue": { low: 295, med: 190, high: 38 }[value],
            } as React.CSSProperties
          }
          className="energy flex items-center gap-4 rounded-2xl border border-field bg-card p-4 text-left transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-tint aria-pressed:ring-2 aria-pressed:ring-accent sm:flex-col sm:items-start"
        >
          <Octopus mood={mood} className="h-14 w-14 shrink-0" />
          <span>
            <span className="block text-lg font-bold">{name}</span>
            <span className="block text-muted">{detail}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export function EnergyQuestion({
  chosen,
  busy,
  onPick,
  onSkip,
}: {
  /** A highlight that was already set, for example last night. */
  chosen?: Task;
  busy: string | null;
  onPick: (energy: NonNullable<DailyPlan["energy"]>) => void;
  onSkip: () => void;
}) {
  return (
    <section className={stage}>
      <h2 className={`${stageTitle} inline`}>How much energy do you have?</h2>
      <Hint k="energy" />
      <p className="mt-2 text-lg">
        {chosen ? (
          <>
            Today&apos;s one thing is already picked:{" "}
            <strong>{chosen.title}</strong>.
          </>
        ) : (
          "There's no wrong answer. It helps pick something that fits."
        )}
      </p>
      <EnergyChoices disabled={Boolean(busy)} onPick={onPick} />
      <button className={`${btnQuiet} -ml-2.5 mt-3`} onClick={onSkip}>
        Skip
      </button>
    </section>
  );
}

/** Suggests one task at a time, so there is never a list to weigh up. */
export function PickOne({
  tasks,
  energy,
  busy,
  extra = false,
  onPick,
  onCreate,
  onCancel,
}: {
  tasks: Task[];
  energy: DailyPlan["energy"];
  busy: string | null;
  extra?: boolean;
  onPick: (id: string) => void;
  onCreate: (title: string) => void;
  onCancel?: () => void;
}) {
  const [passed, setPassed] = useState<string[]>([]);
  const [listing, setListing] = useState(false);
  const [title, setTitle] = useState("");

  const ranked = scoreTasks(tasks, energy ?? undefined).map((row) => row.task);
  const suggestion = ranked.find((task) => !passed.includes(task.id));
  const showList = ranked.length > 0 && (listing || !suggestion);

  return (
    <section className={stage}>
      <div className="flex items-center font-semibold">
        {extra
          ? "One more, if you like"
          : ranked.length
            ? "Today's one thing"
            : "Let's find one thing"}
        <Hint k={ranked.length ? "pickForMe" : "highlight"} />
      </div>

      {ranked.length === 0 ? (
        <h2 className={`${stageTitle} mt-2`}>
          What would make today feel okay?
        </h2>
      ) : showList ? (
        <>
          <h2 className={`${stageTitle} mt-2`}>Which one?</h2>
          <ul className="mt-6 space-y-2">
            {ranked.slice(0, LIST_LIMIT).map((task) => (
              <li key={task.id}>
                <button
                  disabled={Boolean(busy)}
                  onClick={() => onPick(task.id)}
                  className={`${btnGhost} w-full justify-start! text-left`}
                >
                  {task.title}
                </button>
              </li>
            ))}
          </ul>
          {ranked.length > LIST_LIMIT ? (
            <Link href="/inbox" className={`${btnQuiet} -ml-2.5 mt-1`}>
              See the rest in Inbox
            </Link>
          ) : null}
        </>
      ) : suggestion ? (
        <>
          <h2 className={`${stageTitle} mt-2`}>{suggestion.title}</h2>
          {suggestion.firstStep ? (
            <p className="mt-3 text-lg">Starts with: {suggestion.firstStep}</p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-2">
            <BusyButton
              busy={busy === "pick"}
              onClick={() => onPick(suggestion.id)}
            >
              Yes, this one
            </BusyButton>
            {ranked.length > 1 ? (
              <>
                <button
                  className={btnGhost}
                  onClick={() => setPassed([...passed, suggestion.id])}
                >
                  Something else
                </button>
                <button className={btnQuiet} onClick={() => setListing(true)}>
                  Show me the list
                </button>
              </>
            ) : null}
          </div>
        </>
      ) : null}

      <form
        className="mt-6 flex max-w-xl gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim()) onCreate(title.trim());
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-label="A new task for today"
          placeholder={ranked.length ? "Or type something new" : "One thing"}
          className={input}
        />
        <BusyButton
          className={ranked.length ? btnGhost : btn}
          busy={busy === "create"}
          disabled={!title.trim()}
        >
          Choose
        </BusyButton>
      </form>
      {onCancel ? (
        <button className={`${btnQuiet} -ml-2.5 mt-2`} onClick={onCancel}>
          Never mind
        </button>
      ) : null}
    </section>
  );
}
