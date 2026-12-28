"use client";

import Link from "next/link";
import { useState } from "react";
import type { DayContext, DailyPlan, Task } from "@/lib/client";
import { scoreTasks } from "@/lib/statistics";
import { Hint } from "@/components/hint";
import { Icon } from "@/components/icons";
import { Afloat, Octopus } from "@/components/octopus";
import {
  BusyButton,
  bigTitle,
  btn,
  btnGhost,
  btnQuiet,
  input,
} from "@/components/ui";
import { dateWords } from "@/components/use-today";

const LIST_LIMIT = 7;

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
    <section>
      <h2 className={bigTitle}>{carryover.task.title}</h2>
      <p className="mt-4 text-xl">
        Still open from {dateWords(carryover.date, { weekday: "long" })}. What
        would you like to do with it?
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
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
      <p className="mt-6">
        Letting go moves it to Someday. You can bring it back any time.
      </p>
    </section>
  );
}

const energies = [
  { value: "low", name: "Low", detail: "Running on fumes", ground: "bg-low" },
  { value: "med", name: "Medium", detail: "Steady enough", ground: "bg-med" },
  { value: "high", name: "High", detail: "Raring to go", ground: "bg-high" },
] as const;

/** The more energy, the further Inky is out. */
const rising = {
  low: (
    <Afloat mood="sleepy" className="w-40 translate-y-[24%] sm:w-52 lg:w-64" />
  ),
  med: <Afloat className="w-40 sm:w-52 lg:w-64" />,
  high: (
    <Octopus
      mood="happy"
      className="h-28 w-28 sm:h-48 sm:w-48 lg:h-64 lg:w-64"
    />
  ),
};

export function EnergyChoices({
  chosen,
  disabled,
  onPick,
  className = "mt-8 rounded-[1.25rem]",
}: {
  /** Set only where the choice stays on screen after it is made. */
  chosen?: DailyPlan["energy"];
  disabled?: boolean;
  onPick: (energy: NonNullable<DailyPlan["energy"]>) => void;
  className?: string;
}) {
  return (
    <div className={`grid overflow-hidden sm:grid-cols-3 ${className}`}>
      {energies.map(({ value, name, detail, ground }) => (
        <button
          key={value}
          disabled={disabled}
          aria-pressed={chosen === undefined ? undefined : chosen === value}
          onClick={() => onPick(value)}
          // Each one is the colour that the day will turn into.
          className={`group relative flex min-h-32 overflow-hidden px-5 py-4 text-left focus-visible:-outline-offset-4 disabled:opacity-55 sm:min-h-72 sm:px-6 sm:py-5 ${ground}`}
        >
          <span>
            <span className="display flex items-center gap-2 text-3xl leading-tight underline-offset-4 group-hover:underline sm:text-4xl">
              {name}
              {chosen === value ? (
                <Icon name="check" className="h-6 w-6" />
              ) : null}
            </span>
            <span className="block text-lg">{detail}</span>
          </span>
          <span className="absolute bottom-0 right-4 transition-transform duration-300 ease-out group-hover:-translate-y-2 motion-reduce:transition-none sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
            {rising[value]}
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
    <section className="flex flex-1 flex-col">
      <h2 className={bigTitle}>How much energy do you have?</h2>
      <p className="mt-4 text-xl">
        {chosen ? (
          <>
            Today&apos;s one thing is already picked:{" "}
            <strong>{chosen.title}</strong>.
          </>
        ) : (
          "There's no wrong answer. It helps pick something that fits."
        )}
        <Hint k="energy" />
      </p>
      <EnergyChoices
        disabled={Boolean(busy)}
        onPick={onPick}
        className="mt-8 flex-1 rounded-[1.25rem]"
      />
      <button
        className={`${btnQuiet} -ml-2.5 mt-3 self-start`}
        onClick={onSkip}
      >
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
    <section>
      {ranked.length === 0 ? (
        <>
          <h2 className={bigTitle}>What would make today feel okay?</h2>
          <p className="mt-4 text-xl">
            One thing is plenty.
            <Hint k="highlight" />
          </p>
        </>
      ) : showList ? (
        <>
          <h2 className={bigTitle}>Which one?</h2>
          <ul className="mt-8 max-w-2xl space-y-3">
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
          <h2 className={bigTitle}>{suggestion.title}</h2>
          <p className="mt-4 text-xl">
            {extra ? "One more, if you like?" : "Is this today's one thing?"}
            {suggestion.firstStep
              ? ` It starts with: ${suggestion.firstStep}.`
              : ""}
            <Hint k="pickForMe" />
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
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
        className="mt-8 flex max-w-2xl gap-3"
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
