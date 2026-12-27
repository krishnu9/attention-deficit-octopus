"use client";

import { useEffect, useRef, useState } from "react";
import type { DailyPlan, Task } from "@/lib/client";
import { clock, countdown } from "@/lib/countdown";
import { TOUR_DONE, TOUR_STEPS, tourAt } from "@/lib/tour";
import { FirstStep } from "@/components/first-step";
import { FullScreen } from "@/components/full-screen";
import { Octopus } from "@/components/octopus";
import { EnergyChoices } from "@/components/start-day";
import {
  BusyButton,
  ErrorText,
  bigTitle,
  btn,
  btnGhost,
  btnQuiet,
  input,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import { useNow } from "@/components/use-sprint";

const EXAMPLE = "Tidy the kitchen";
const DEMO_SECONDS = 10;

const heading = `${bigTitle} outline-none`;

const places: [string, string][] = [
  [
    "Today",
    "Your one thing, and a brain dump for the noise. Too much? Press Just one thing.",
  ],
  ["Inbox", "Everything you capture waits here until you want it."],
  ["Week", "The real work you did, and what helped."],
  ["Projects", "For things bigger than one task."],
  [
    "Settings",
    "Pick your colours, or connect your calendar, Claude or ChatGPT.",
  ],
];

/**
 * Shows a new person around by setting up their first day with them.
 * Answers are saved as they are given, so leaving early loses nothing.
 */
export function Tour({
  step,
  task,
  plan,
  onMove,
  onCreate,
  onPatch,
  onPlan,
}: {
  step: number;
  /** The task they typed. Missing when they skipped that question. */
  task: Task | undefined;
  plan: DailyPlan;
  /** Saves the place in the tour, in the form of lib/tour.ts. */
  onMove: (place: string) => void;
  onCreate: (title: string) => Promise<string>;
  onPatch: (id: string, patch: Partial<Task>) => Promise<void>;
  onPlan: (patch: Partial<DailyPlan>) => Promise<void>;
}) {
  const [title, setTitle] = useState<string | null>(null);
  const [exampleStep, setExampleStep] = useState<string | null>(null);
  const { busy, error, run } = useBusy();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Each question replaces the last, so move screen readers and scroll to it.
  useEffect(() => {
    if (step > 0) headingRef.current?.focus();
  }, [step]);

  const go = (to: number, taskId = task?.id) => onMove(tourAt(to, taskId));
  const leave = () => onMove(TOUR_DONE);
  const typed = (title ?? task?.title ?? "").trim();
  const canChoose = task && !plan.highlightTaskId && !plan.closedAt;

  const saveTitle = () =>
    run("title", async () => {
      if (!typed || typed === task?.title) return go(2);
      if (task) await onPatch(task.id, { title: typed });
      go(2, task?.id ?? (await onCreate(typed)));
    });

  if (step === 0) {
    return (
      <FullScreen label="Welcome to Inky" onClose={leave}>
        <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center px-5 sm:px-8 py-10">
          <Octopus className="h-40 w-40 sm:h-52 sm:w-52" />
          <h2 className={`${heading} mt-6`}>Hi, I&apos;m Inky.</h2>
          <p className="display mt-3 text-2xl leading-tight sm:text-3xl">
            Eight arms. One thing at a time.
          </p>
          <p className="mt-4 text-xl">
            I help you pick one thing and start it. Let&apos;s set up today
            together, and you&apos;ll see how everything works on the way.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button className={btn} onClick={() => go(1)}>
              Show me
            </button>
            <button className={btnQuiet} onClick={leave}>
              Skip the tour
            </button>
          </div>
          <p className="mt-6">
            Five short steps. You can see it again from your profile, at the top
            right.
          </p>
        </div>
      </FullScreen>
    );
  }

  return (
    <FullScreen label="Tour of Inky" onClose={leave}>
      <div className="mx-auto flex min-h-full max-w-3xl flex-col px-5 sm:px-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(1.5rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <p className="text-muted">
            Step {step} of {TOUR_STEPS}
          </p>
          <button className={btnQuiet} onClick={leave}>
            {step === TOUR_STEPS ? "Done" : "Skip the tour"}
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-center py-8">
          {step === 1 ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void saveTitle();
              }}
            >
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                What&apos;s one thing on your mind?
              </h2>
              <p className="mt-4 text-xl">
                A busy mind has lots of ideas. Catch one before it vanishes, and
                you can stop holding it in your head.
              </p>
              <input
                value={title ?? task?.title ?? ""}
                onChange={(event) => setTitle(event.target.value)}
                aria-label="One thing on your mind"
                placeholder={EXAMPLE}
                enterKeyHint="next"
                className={`${input} mt-6`}
              />
              <p className="mt-3 text-muted">
                Later, <strong className="text-fg">Capture</strong> does this
                from any screen, even offline.
              </p>
              <Moves
                next={typed ? "Next" : "Skip"}
                busy={busy === "title"}
                onBack={() => go(0)}
              />
            </form>
          ) : step === 2 ? (
            <>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                How much energy do you have?
              </h2>
              <p className="mt-4 text-xl">
                It comes and goes, so plan around today&apos;s. Pick one, watch
                the colour change, and Inky suggests tasks that fit.
              </p>
              <EnergyChoices
                chosen={plan.energy}
                onPick={(energy) => run("energy", () => onPlan({ energy }))}
              />
              <Moves
                next={plan.energy ? "Next" : "Skip"}
                onNext={() => go(3)}
                onBack={() => go(1)}
              />
            </>
          ) : step === 3 ? (
            <>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                Make it tiny.
              </h2>
              <p className="mt-4 text-xl">
                Starting is the hard part, so Inky asks for a first step that is
                almost too easy. {task ? "Here's yours:" : "Here's an example:"}
              </p>
              <div className="mt-8">
                <p className="mb-6 text-xl">
                  The task: <strong>{task?.title ?? EXAMPLE}</strong>
                </p>
                <FirstStep
                  task={task ?? { title: EXAMPLE, firstStep: exampleStep }}
                  busy={busy === "step"}
                  onSave={(firstStep) =>
                    task
                      ? run("step", () => onPatch(task.id, { firstStep }))
                      : Promise.resolve(setExampleStep(firstStep))
                  }
                />
              </div>
              <Moves
                next={(task ? task.firstStep : exampleStep) ? "Next" : "Skip"}
                onNext={() => go(4)}
                onBack={() => go(2)}
              />
            </>
          ) : step === 4 ? (
            <>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                See time as ink.
              </h2>
              <p className="mt-4 text-xl">
                It&apos;s easy to lose track of time. When you focus, the screen
                fills with ink that drains, so you can see how much is left.
              </p>
              <InkDemo />
              <Moves next="Next" onNext={() => go(5)} onBack={() => go(3)} />
            </>
          ) : (
            <>
              <h2 ref={headingRef} tabIndex={-1} className={heading}>
                The rest can wait.
              </h2>
              <p className="mt-4 text-xl">
                You only need Today. When you&apos;ve had enough, close the day
                there. Nothing is ever overdue.
              </p>
              <dl className="mt-8 grid gap-x-8 gap-y-3 text-lg sm:grid-cols-[auto_minmax(0,1fr)]">
                {places.map(([name, text]) => (
                  <div key={name} className="sm:contents">
                    <dt className="display text-xl leading-snug">{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              {canChoose ? (
                <div className="mt-8">
                  <p className="text-lg">
                    Make <strong>{task.title}</strong> today&apos;s one thing?
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <BusyButton
                      busy={busy === "choose"}
                      onClick={() =>
                        run("choose", async () => {
                          await onPlan({ highlightTaskId: task.id });
                          leave();
                        })
                      }
                    >
                      Yes, let&apos;s go
                    </BusyButton>
                    <button
                      className={btnGhost}
                      disabled={Boolean(busy)}
                      onClick={leave}
                    >
                      Not today
                    </button>
                    <button className={btnQuiet} onClick={() => go(4)}>
                      Back
                    </button>
                  </div>
                </div>
              ) : (
                <Moves next="Open Today" onNext={leave} onBack={() => go(4)} />
              )}
            </>
          )}
          <ErrorText>{error}</ErrorText>
        </div>
      </div>
    </FullScreen>
  );
}

/** Without `onNext`, the main button submits the form around it. */
function Moves({
  next,
  busy,
  onNext,
  onBack,
}: {
  next: string;
  busy?: boolean;
  onNext?: () => void;
  onBack: () => void;
}) {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <BusyButton
        type={onNext ? "button" : "submit"}
        busy={busy}
        onClick={onNext}
      >
        {next}
      </BusyButton>
      <button type="button" className={btnQuiet} onClick={onBack}>
        Back
      </button>
    </div>
  );
}

/** Ten seconds of the real countdown. Nothing is recorded. */
function InkDemo() {
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const now = useNow(startedAt !== null);
  const state =
    startedAt && now !== null
      ? countdown({ startedAt, plannedMin: DEMO_SECONDS / 60 }, now)
      : null;
  const finished = state?.finished ?? false;

  const words = (
    <div className="flex h-full flex-col justify-between p-6">
      <p className="display text-2xl">
        {finished ? "Time's up. Stop, or carry on." : "Just ten seconds"}
      </p>
      <p className="display text-7xl leading-none tabular-nums">
        {clock(state?.remaining ?? DEMO_SECONDS * 1000)}
      </p>
    </div>
  );

  return (
    <>
      <div className="relative mt-6 h-56 overflow-hidden rounded-[0.625rem] border border-fg">
        <div className="absolute inset-0">{words}</div>
        {finished ? null : (
          <div
            aria-hidden="true"
            className="ink-layer absolute inset-0 bg-ink text-ink-fg"
            style={
              {
                "--drained": (1 - (state?.fraction ?? 1)).toFixed(4),
              } as React.CSSProperties
            }
          >
            {words}
          </div>
        )}
      </div>
      <button
        className={`${btnGhost} mt-3 self-start`}
        disabled={startedAt !== null && !finished}
        onClick={() => setStartedAt(new Date().toISOString())}
      >
        {finished ? "Again" : "Try ten seconds"}
      </button>
    </>
  );
}
