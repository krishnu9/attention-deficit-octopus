"use client";

import { useEffect, useRef, useState } from "react";
import useSWR, { mutate } from "swr";
import { api, fetcher, type Sprint, type Task } from "@/lib/client";
import { chime } from "@/lib/chime";
import { clock, countdown, duration } from "@/lib/countdown";
import { sprintMinutes } from "@/lib/sprints";
import { CaptureForm } from "@/components/capture-form";
import { FullScreen } from "@/components/full-screen";
import { Icon } from "@/components/icons";
import { Afloat, Octopus } from "@/components/octopus";
import { SavedInput, toMinutes } from "@/components/saved-input";
import {
  BusyButton,
  ErrorText,
  btn,
  btnGhost,
  btnQuiet,
  choice,
  input,
  label,
  sectionTitle,
} from "@/components/ui";
import { useBusy } from "@/components/use-busy";
import {
  correctSprint,
  endSprint,
  extendSprint,
  rateSprint,
  startSprint,
  useNow,
  useSprint,
} from "@/components/use-sprint";
import { useStored } from "@/components/use-stored";
import { level } from "@/components/well";

const BREAK_MIN = 5;
const MORE_MIN = 5;

const time = (date: Date) =>
  date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

/** Keeps the countdown visible instead of letting a phone go dark. */
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock?.request("screen");
        if (gone) void lock?.release();
      } catch {
        // Refused, for example on low battery. The timer still runs.
      }
    };
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, []);
}

/** Shows the running sprint over any screen, and what to do when it ends. */
export function FocusView() {
  const sprint = useSprint();
  const [minimised] = useStored("minimised");
  const [ended, setEnded] = useState<Sprint | null>(null);

  if (sprint) {
    return minimised === sprint.id ? null : (
      <Running
        key={sprint.id}
        sprint={sprint}
        onEnded={(result) => setEnded(result.kind === "focus" ? result : null)}
      />
    );
  }
  return ended ? (
    <Ended
      sprint={ended}
      onCorrected={setEnded}
      onClose={() => setEnded(null)}
    />
  ) : null;
}

function Running({
  sprint,
  onEnded,
}: {
  sprint: Sprint;
  onEnded: (sprint: Sprint) => void;
}) {
  const now = useNow(true);
  const [, setMinimised] = useStored("minimised");
  const [muted, setMuted] = useStored("muted");
  const { data: tasks = [] } = useSWR<Task[]>("/api/v1/tasks", fetcher);
  const { busy, error, run } = useBusy();
  const [real, setReal] = useState(String(sprint.plannedMin ?? ""));
  useWakeLock();

  const state = now === null ? null : countdown(sprint, now);
  const task = tasks.find((item) => item.id === sprint.taskId);
  const resting = sprint.kind === "break";
  const finished = state?.finished ?? false;

  // Ring only when the end is seen live, not when reopening a finished timer.
  const wasRunning = useRef(false);
  useEffect(() => {
    if (finished && wasRunning.current && !muted) chime();
    if (state) wasRunning.current = !finished;
  }, [finished, state, muted]);

  const end = (minutes?: number) =>
    run("end", async () => onEnded(await endSprint(sprint.id, minutes)));
  const more = () =>
    run("more", () =>
      extendSprint(
        sprint.id,
        Math.ceil((state?.elapsed ?? 0) / 60_000) + MORE_MIN,
      ),
    );

  const words = (
    <TankWords
      heading={
        resting ? "Rest" : (task?.firstStep ?? task?.title ?? "Focus time")
      }
      detail={
        resting
          ? "Look away from the screen. Move if you can."
          : task?.firstStep
            ? task.title
            : null
      }
      clockText={
        !state
          ? ""
          : state.remaining === null
            ? clock(state.elapsed, "down")
            : clock(state.remaining)
      }
      until={
        state?.endsAt
          ? finished
            ? `Ended at ${time(state.endsAt)}`
            : `Until ${time(state.endsAt)}`
          : "Open-ended"
      }
    />
  );

  return (
    <FullScreen
      label={resting ? "Break" : "Focus"}
      onClose={() => setMinimised(sprint.id)}
    >
      <div className="flex min-h-full flex-col lg:flex-row">
        <div
          className="tank tank-draining relative min-h-[46dvh] flex-1 overflow-hidden"
          style={level(state?.fraction ?? 0)}
        >
          <div className="absolute inset-0 text-fg">{words}</div>
          {state?.remaining != null && !finished ? (
            <>
              <div className="floating pointer-events-none right-3 w-24 sm:right-[8%] sm:w-48 lg:w-72">
                <Afloat
                  mood={resting ? "sleepy" : "awake"}
                  className="w-full"
                />
              </div>
              <div aria-hidden="true" className="ink-layer pointer-events-none">
                {words}
              </div>
            </>
          ) : null}
        </div>

        <div className="flex flex-col gap-5 bg-wash px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-8 lg:w-[26rem] lg:justify-between lg:py-8">
          <div className="order-last flex items-center justify-between lg:order-first">
            <button
              className={btnQuiet}
              onClick={() => setMinimised(sprint.id)}
            >
              Leave it running
            </button>
            {sprint.plannedMin ? (
              <button
                className={btnQuiet}
                aria-pressed={!muted}
                onClick={() => setMuted(muted ? null : "yes")}
              >
                <Icon name={muted ? "mute" : "sound"} className="h-5 w-5" />
                {muted ? "Sound off" : "Sound on"}
              </button>
            ) : null}
          </div>

          <div className="space-y-4" aria-live="polite">
            {state?.forgotten && !resting ? (
              <>
                <Octopus mood="sleepy" className="h-20 w-20" />
                <h2 className={sectionTitle}>Did you stop a while ago?</h2>
                <p className="text-muted">
                  {state.endsAt
                    ? `The timer ran out at ${time(state.endsAt)}. `
                    : "This timer has been on for a long time. "}
                  How long did you really focus?
                </p>
                <form
                  className="flex items-center gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void end(toMinutes(real) ?? 0);
                  }}
                >
                  <input
                    type="number"
                    min={0}
                    required
                    value={real}
                    onChange={(event) => setReal(event.target.value)}
                    aria-label="Minutes you really focused"
                    className={`${input} w-24!`}
                  />
                  <span className="flex-1">minutes</span>
                  <BusyButton busy={busy === "end"}>Save</BusyButton>
                </form>
                <div className="grid gap-3">
                  <button
                    className={btnGhost}
                    disabled={Boolean(busy)}
                    onClick={() => end()}
                  >
                    I worked the whole {duration(state.elapsed / 60_000)}
                  </button>
                  <BusyButton
                    className={btnQuiet}
                    busy={busy === "more"}
                    onClick={more}
                  >
                    I&apos;m still working
                  </BusyButton>
                </div>
              </>
            ) : finished ? (
              <>
                <Octopus mood="happy" className="h-20 w-20" />
                <h2 className={sectionTitle}>
                  {resting ? "Break's over" : "Time's up"}
                </h2>
                <p className="text-muted">
                  {resting
                    ? "Come back when you're ready."
                    : "Stopping here is fine. So is carrying on."}
                </p>
                <div className="grid gap-3">
                  <BusyButton busy={busy === "end"} onClick={() => end()}>
                    {resting ? "Back to Inky" : "Stop here"}
                  </BusyButton>
                  <BusyButton
                    className={btnGhost}
                    busy={busy === "more"}
                    onClick={more}
                  >
                    {MORE_MIN} more minutes
                  </BusyButton>
                </div>
              </>
            ) : (
              <>
                {resting ? null : (
                  <div>
                    <p className={`${label} mb-2`}>
                      Something else on your mind?
                    </p>
                    <CaptureForm confirm quiet placeholder="Park it here" />
                  </div>
                )}
                <BusyButton
                  className={`${btnGhost} w-full`}
                  busy={busy === "end"}
                  onClick={() => end()}
                >
                  {resting ? "End the break" : "Stop"}
                </BusyButton>
              </>
            )}
            <ErrorText>{error}</ErrorText>
          </div>
          <span className="hidden lg:block" />
        </div>
      </div>
    </FullScreen>
  );
}

function TankWords({
  heading,
  detail,
  clockText,
  until,
}: {
  heading: string;
  detail: string | null;
  clockText: string;
  until: string;
}) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 px-5 pb-7 pt-[calc(1.75rem+env(safe-area-inset-top))] sm:p-10 lg:p-14">
      <div className="max-w-3xl">
        <p className="line-clamp-4 display pr-[22%] text-4xl leading-[1.02] sm:pr-0 sm:text-6xl">
          {heading}
        </p>
        {detail ? <p className="mt-3 line-clamp-2 text-lg">{detail}</p> : null}
      </div>
      <div>
        <p
          role="timer"
          className="display text-[5.5rem] leading-none tracking-normal! tabular-nums sm:text-[12rem]"
        >
          {clockText}
        </p>
        <p className="mt-3 text-lg">{until}</p>
      </div>
    </div>
  );
}

const ratings = ["Scattered", "Drifting", "Okay", "Focused", "Locked in"];

function Ended({
  sprint,
  onCorrected,
  onClose,
}: {
  sprint: Sprint;
  onCorrected: (sprint: Sprint) => void;
  onClose: () => void;
}) {
  const { data: tasks = [] } = useSWR<Task[]>("/api/v1/tasks", fetcher);
  const [rating, setRating] = useState<number | null>(null);
  const { busy, error, run } = useBusy();
  const task = tasks.find((item) => item.id === sprint.taskId);
  const open = task?.status === "inbox" || task?.status === "active";
  const minutes = sprintMinutes(
    new Date(sprint.startedAt),
    sprint.endedAt ? new Date(sprint.endedAt) : null,
  );

  async function correct(text: string) {
    let saved = false;
    await run("correct", async () => {
      onCorrected(await correctSprint(sprint.id, toMinutes(text) ?? 0));
      saved = true;
    });
    return saved;
  }

  return (
    <FullScreen label="Focus finished" onClose={onClose}>
      <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center gap-8 px-5 sm:px-8 py-10">
        <div>
          <Octopus mood="happy" className="h-32 w-32" />
          <h2 className="display mt-4 text-[2.5rem] leading-[1.03] sm:text-6xl">
            {minutes < 1
              ? "You started."
              : `${duration(minutes)} of real work.`}
          </h2>
          <p className="mt-4 text-xl">
            {task ? `On ${task.title}. ` : ""}
            {minutes < 1 ? "Starting is the hard part." : "That counts."}
          </p>
        </div>

        <label className="flex items-center gap-3">
          <span className={label}>Not right? Fix the minutes</span>
          <SavedInput
            type="number"
            min={0}
            value={String(minutes)}
            onSave={correct}
            className={`${input} w-24!`}
          />
        </label>

        <fieldset>
          <legend className={label}>How did it feel? You can skip this.</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {ratings.map((name, index) => (
              <button
                key={name}
                className={choice}
                aria-pressed={rating === index + 1}
                onClick={() =>
                  run("rate", async () => {
                    setRating(index + 1);
                    await rateSprint(sprint.id, index + 1);
                  })
                }
              >
                {name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3">
          <BusyButton
            className={btn}
            busy={busy === "break"}
            onClick={() =>
              run("break", async () => {
                await startSprint("break", BREAK_MIN);
                onClose();
              })
            }
          >
            Take a {BREAK_MIN}-minute break
          </BusyButton>
          {task && open ? (
            <BusyButton
              className={btnGhost}
              busy={busy === "done"}
              onClick={() =>
                run("done", async () => {
                  await api(`/api/v1/tasks/${task.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ status: "done" }),
                  });
                  await mutate(
                    (key) =>
                      typeof key === "string" &&
                      /^\/api\/v1\/(day|summary|tasks)\b/.test(key),
                  );
                  onClose();
                })
              }
            >
              The task is done
            </BusyButton>
          ) : null}
          <button className={btnQuiet} onClick={onClose}>
            Back to Inky
          </button>
        </div>
        <ErrorText>{error}</ErrorText>
      </div>
    </FullScreen>
  );
}
