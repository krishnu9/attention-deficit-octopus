"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  api,
  dayPath,
  fetcher,
  type DailyPlan,
  type DayContext,
  type Task,
} from "@/lib/client";
import { countdown } from "@/lib/countdown";
import { addDays } from "@/lib/time";
import { TOUR_KEY, readTour } from "@/lib/tour";
import { BrainDump } from "@/components/brain-dump";
import { CloseDay } from "@/components/close-day";
import { FirstStep } from "@/components/first-step";
import { Hint } from "@/components/hint";
import { Octopus } from "@/components/octopus";
import {
  CarryOver,
  EnergyQuestion,
  PickOne,
  stage,
  stageTitle,
} from "@/components/start-day";
import { TinyHabit } from "@/components/tiny-habit";
import { Tour } from "@/components/tour";
import {
  BusyButton,
  ErrorText,
  LoadError,
  Skeleton,
  btn,
  btnGhost,
  btnQuiet,
  choice,
  label,
  pageTitle,
  sectionTitle,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import { endSprint, startSprint, useSprint } from "@/components/use-sprint";
import { useStored } from "@/components/use-stored";
import { dateWords, useToday } from "@/components/use-today";

const LENGTHS = [5, 15, 25];

export default function TodayPage() {
  const date = useToday();
  const {
    data: plan,
    mutate: mutatePlan,
    error: planError,
  } = useSWR<DailyPlan>(date ? `/api/v1/daily?date=${date}` : null, fetcher);
  const {
    data: tasks,
    mutate: mutateTasks,
    error: tasksError,
  } = useSWR<Task[]>("/api/v1/tasks", fetcher);
  const {
    data: day,
    mutate: mutateDay,
    error: dayError,
  } = useSWR<DayContext>(date ? dayPath(date) : null, fetcher);

  const [oneThing, setOneThing] = useStored("one-thing");
  // Each holds the date it was answered on, so it asks again the next day.
  const [energySkipped, skipEnergy] = useStored("energy-skipped");
  const [carrySkipped, skipCarry] = useStored("carry-skipped");
  // A bonus task after the highlight, kept apart so the finished highlight stays.
  const [extra, setExtra] = useStored("extra");
  const [pickingExtra, setPickingExtra] = useState(false);
  const [closing, setClosing] = useState(false);
  const [tourPlace, setTourPlace] = useStored(TOUR_KEY);
  const sprint = useSprint();
  const { busy, error, run } = useBusy();

  if (!date) return <TodaySkeleton />;
  if ((planError && !plan) || (tasksError && !tasks)) {
    return (
      <LoadError
        message="Could not load today."
        onRetry={() => {
          mutatePlan();
          mutateTasks();
          mutateDay();
        }}
      />
    );
  }
  // Without the day's context the start still works, so its error does not block.
  if (!plan || !tasks || (!day && !dayError)) return <TodaySkeleton />;

  const open = tasks.filter(
    (task) => task.status === "inbox" || task.status === "active",
  );
  const highlight = tasks.find((task) => task.id === plan.highlightTaskId);
  const [extraDate, extraId] = (extra ?? "").split(":");
  const extraTask =
    extraDate === date ? open.find((task) => task.id === extraId) : undefined;
  const bare = oneThing === "on";
  const tour = readTour(tourPlace, tasks.length);

  async function savePlan(patch: Partial<DailyPlan>) {
    try {
      await mutatePlan(
        async () => {
          await api("/api/v1/daily", {
            method: "POST",
            body: JSON.stringify({ date, ...patch }),
          });
          return fetcher<DailyPlan>(`/api/v1/daily?date=${date}`);
        },
        {
          optimisticData: (current) => ({ ...(current ?? plan!), ...patch }),
          rollbackOnError: true,
          revalidate: false,
        },
      );
    } catch (caught) {
      void mutatePlan();
      throw caught;
    }
  }

  async function patchTask(id: string, patch: Partial<Task>) {
    const saved = await api<Task>(`/api/v1/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    await mutateTasks(
      (list = []) => list.map((task) => (task.id === id ? saved : task)),
      { revalidate: false },
    );
    void mutateDay();
  }

  async function createTask(title: string) {
    const task = await api<Task>("/api/v1/tasks", {
      method: "POST",
      body: JSON.stringify({ title, status: "active", createdBy: "human" }),
    });
    await mutateTasks((list = []) => [task, ...list], { revalidate: false });
    return task.id;
  }

  async function choose(id: string) {
    if (pickingExtra) {
      setExtra(`${date}:${id}`);
      setPickingExtra(false);
    } else {
      await savePlan({ highlightTaskId: id });
    }
  }

  const picker = (
    <PickOne
      tasks={open}
      energy={plan.energy}
      busy={busy}
      extra={pickingExtra}
      onPick={(id) => run("pick", () => choose(id))}
      onCreate={(title) =>
        run("create", async () => choose(await createTask(title)))
      }
      onCancel={pickingExtra ? () => setPickingExtra(false) : undefined}
    />
  );

  const working = (task: Task, isExtra: boolean) => (
    <WorkOn
      key={task.id}
      task={task}
      eyebrow={isExtra ? "One more" : "Today's one thing"}
      lowEnergy={plan.energy === "low"}
      busy={busy}
      onStart={(minutes) =>
        run("start", () => startSprint("focus", minutes, task.id))
      }
      onStep={(firstStep) => run("step", () => patchTask(task.id, { firstStep }))}
      onDone={() =>
        run("done", async () => {
          // A forgotten timer is left alone, so it can ask for the real time.
          if (
            sprint?.taskId === task.id &&
            !countdown(sprint, Date.now()).forgotten
          ) {
            await endSprint(sprint.id);
          }
          await patchTask(task.id, { status: "done" });
        })
      }
      onSwap={() =>
        run("swap", async () => {
          if (isExtra) setExtra(null);
          else {
            // Swapping out a carried-over task is an answer, so don't offer it again.
            skipCarry(date);
            await savePlan({ highlightTaskId: null });
          }
        })
      }
    />
  );

  const carryover = day?.carryover;
  const highlightDone = highlight?.status === "done";
  let main: React.ReactNode;
  if (plan.closedAt) {
    main = (
      <Closed
        date={date}
        busy={busy === "reopen"}
        tasks={tasks}
        onReopen={() =>
          run("reopen", async () => {
            await api("/api/v1/daily", {
              method: "POST",
              body: JSON.stringify({ date, closed: false }),
            });
            await mutatePlan();
          })
        }
      />
    );
  } else if (pickingExtra) {
    main = picker;
  } else if (extraTask) {
    main = working(extraTask, true);
  } else if (highlight && highlightDone) {
    main = (
      <section className={stage}>
        <Octopus mood="happy" className="h-20 w-20" />
        <h2 className={`${stageTitle} mt-4`}>You did your one thing.</h2>
        <p className="mt-2 text-lg">
          {highlight.title}. Anything else today is extra.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          <button className={btn} onClick={() => setClosing(true)}>
            Close the day
          </button>
          <button className={btnGhost} onClick={() => setPickingExtra(true)}>
            Do one more
          </button>
        </div>
      </section>
    );
  } else if (!highlight && carryover && carrySkipped !== date) {
    main = (
      <CarryOver
        carryover={carryover}
        busy={busy}
        onKeep={() =>
          run("keep", () => savePlan({ highlightTaskId: carryover.task.id }))
        }
        onShrink={() =>
          run("shrink", async () => {
            // Clearing the old step brings up the choice of tiny ones.
            await patchTask(carryover.task.id, { firstStep: null });
            await savePlan({ highlightTaskId: carryover.task.id });
          })
        }
        onLetGo={() =>
          run("let-go", async () => {
            await patchTask(carryover.task.id, { status: "someday" });
            skipCarry(date);
          })
        }
        onSkip={() => skipCarry(date)}
      />
    );
  } else if (!plan.energy && energySkipped !== date) {
    main = (
      <EnergyQuestion
        chosen={highlight}
        busy={busy}
        onPick={(energy) => run("energy", () => savePlan({ energy }))}
        onSkip={() => skipEnergy(date)}
      />
    );
  } else if (highlight) {
    main = working(highlight, false);
  } else {
    main = picker;
  }

  return (
    <div className={`space-y-5 ${bare ? "mx-auto max-w-3xl lg:pt-6" : ""}`}>
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h1 className={bare ? "sr-only" : pageTitle}>
          <time dateTime={date}>{dateWords(date)}</time>
        </h1>
        <div className="flex items-center max-sm:-ml-2.5">
          {plan.energy && !bare && !plan.closedAt ? (
            <button
              className={btnQuiet}
              disabled={Boolean(busy)}
              onClick={() =>
                run("energy", async () => {
                  skipEnergy(null);
                  await savePlan({ energy: null });
                })
              }
            >
              {{ low: "Low", med: "Medium", high: "High" }[plan.energy]} energy
            </button>
          ) : null}
          <button
            className={btnQuiet}
            aria-pressed={bare}
            onClick={() => setOneThing(bare ? null : "on")}
          >
            {bare ? "Show everything" : "Just one thing"}
          </button>
          <Hint k="overwhelm" />
        </div>
      </header>

      {main}
      <ErrorText>{error}</ErrorText>

      {bare ? null : (
        <div className="grid items-start gap-5 md:grid-cols-[3fr_2fr]">
          <BrainDump
            key={plan.id}
            plan={plan}
            leftover={day?.leftoverDump ?? null}
            savePlan={savePlan}
          />
          <TinyHabit key={`${plan.id}-habit`} plan={plan} savePlan={savePlan} />
        </div>
      )}

      {bare || plan.closedAt || highlightDone ? null : (
        <section className="flex flex-wrap items-center justify-between gap-3 px-1 pt-2">
          <div className="flex items-center gap-3">
            <Octopus mood="sleepy" className="h-12 w-12" />
            <div>
              <h2 className={sectionTitle}>Enough for today?</h2>
              <p className="text-muted">Closing takes about a minute.</p>
            </div>
          </div>
          <button className={btnGhost} onClick={() => setClosing(true)}>
            Close the day
          </button>
        </section>
      )}

      {closing ? (
        <CloseDay
          plan={plan}
          day={day}
          open={open}
          onClose={() => setClosing(false)}
          onSaved={() => mutatePlan()}
        />
      ) : null}

      {tour ? (
        <Tour
          step={tour.step}
          task={open.find((task) => task.id === tour.taskId)}
          plan={plan}
          onMove={setTourPlace}
          onCreate={createTask}
          onPatch={patchTask}
          onPlan={savePlan}
        />
      ) : null}
    </div>
  );
}

function WorkOn({
  task,
  eyebrow,
  lowEnergy,
  busy,
  onStart,
  onStep,
  onDone,
  onSwap,
}: {
  task: Task;
  eyebrow: string;
  lowEnergy: boolean;
  busy: string | null;
  onStart: (minutes: number) => void;
  onStep: (step: string | null) => Promise<void>;
  onDone: () => void;
  onSwap: () => void;
}) {
  const [minutes, setMinutes] = useState(lowEnergy ? 5 : 15);
  const running = useSprint();
  const [, setMinimised] = useStored("minimised");

  return (
    <section className={stage}>
      <p className="flex items-center font-semibold">
        {eyebrow} <Hint k="highlight" />
      </p>
      <h2 className={`${stageTitle} mt-1`}>{task.title}</h2>

      <div className="mt-6 rounded-2xl bg-card p-5">
        <FirstStep task={task} busy={busy === "step"} onSave={onStep} />
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4">
        {running ? (
          <button className={btn} onClick={() => setMinimised(null)}>
            Back to the timer
          </button>
        ) : (
          <>
            <fieldset>
              <legend className={`${label} text-fg!`}>
                For how long?
                <Hint k="sprint" />
              </legend>
              <div className="mt-2 flex gap-2">
                {LENGTHS.map((length) => (
                  <button
                    key={length}
                    className={choice}
                    aria-pressed={minutes === length}
                    onClick={() => setMinutes(length)}
                  >
                    {length} min
                  </button>
                ))}
              </div>
            </fieldset>
            <BusyButton
              className={`${btn} min-h-12! px-7! text-lg! max-sm:w-full`}
              busy={busy === "start"}
              onClick={() => onStart(minutes)}
            >
              Start
            </BusyButton>
          </>
        )}
      </div>

      <div className="-ml-2.5 mt-4 flex flex-wrap">
        <BusyButton
          className={btnQuiet}
          busy={busy === "done"}
          onClick={onDone}
        >
          It&apos;s done
        </BusyButton>
        <BusyButton
          className={btnQuiet}
          busy={busy === "swap"}
          onClick={onSwap}
        >
          Swap it
        </BusyButton>
      </div>
    </section>
  );
}

function Closed({
  date,
  tasks,
  busy,
  onReopen,
}: {
  date: string;
  tasks: Task[];
  busy: boolean;
  onReopen: () => void;
}) {
  const { data: tomorrow } = useSWR<DailyPlan>(
    `/api/v1/daily?date=${addDays(date, 1)}`,
    fetcher,
  );
  const next = tasks.find((task) => task.id === tomorrow?.highlightTaskId);
  return (
    <section className={stage}>
      <Octopus mood="sleepy" className="h-20 w-20" />
      <h2 className={`${stageTitle} mt-4`}>That&apos;s today closed.</h2>
      <p className="mt-2 text-lg">
        {next ? `Tomorrow starts with: ${next.title}.` : "Rest well."}
      </p>
      <BusyButton
        className={`${btnQuiet} -ml-2.5 mt-6`}
        busy={busy}
        onClick={onReopen}
      >
        Reopen today
      </BusyButton>
    </section>
  );
}

function TodaySkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-80 w-full rounded-3xl!" />
      <div className="grid gap-5 md:grid-cols-[3fr_2fr]">
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}
