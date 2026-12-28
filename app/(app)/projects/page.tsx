"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { api, fetcher, type Goal, type Project, type Task } from "@/lib/client";
import { scoreTasks } from "@/lib/statistics";
import {
  Below,
  BusyButton,
  ErrorText,
  LoadError,
  PageHeader,
  Skeleton,
  btnGhost,
  btnQuiet,
  input,
  label,
} from "@/components/ui";
import { Hint } from "@/components/hint";
import { Icon } from "@/components/icons";
import { useBusy } from "@/components/use-busy";

const GOAL = "goal";
const LOOSE = "loose";

export default function ProjectsPage() {
  const {
    data: goals = [],
    mutate: mutateGoals,
    isLoading: loadingGoals,
    error: goalsError,
  } = useSWR<Goal[]>("/api/v1/goals", fetcher);
  const {
    data: projects = [],
    mutate: mutateProjects,
    isLoading: loadingProjects,
    error: projectsError,
  } = useSWR<Project[]>("/api/v1/projects", fetcher);

  const { data: tasks = [] } = useSWR<Task[]>(
    "/api/v1/tasks?status=open",
    fetcher,
  );

  const [goalTitle, setGoalTitle] = useState("");
  const [goalWhy, setGoalWhy] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  // Which form is open: the goal form, or the project form of one goal.
  const [adding, setAdding] = useState<string | null>(null);
  const { busy, error, run } = useBusy();

  async function addGoal(event: React.FormEvent) {
    event.preventDefault();
    if (!goalTitle.trim()) return;
    await run("goal", async () => {
      await api("/api/v1/goals", {
        method: "POST",
        body: JSON.stringify({
          title: goalTitle.trim(),
          why: goalWhy.trim() || null,
        }),
      });
      setGoalTitle("");
      setGoalWhy("");
      setAdding(null);
      mutateGoals();
    });
  }

  async function createProject(goalId: string | null) {
    if (!projectTitle.trim()) return;
    await run("project", async () => {
      await api("/api/v1/projects", {
        method: "POST",
        body: JSON.stringify({ title: projectTitle.trim(), goalId }),
      });
      setAdding(null);
      mutateProjects();
    });
  }

  // A project whose goal is gone still has to show somewhere.
  const loose = projects.filter(
    (project) => !goals.some((goal) => goal.id === project.goalId),
  );
  const loading = loadingGoals || loadingProjects;
  const failed = goalsError || projectsError;

  function open(form: string) {
    setProjectTitle("");
    setAdding(form);
  }

  /** A project is added where it will show: under its goal. */
  const addProject = (goalId: string | null) =>
    adding === (goalId ?? LOOSE) ? (
      <form
        className="mt-5 flex max-w-2xl flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void createProject(goalId);
        }}
      >
        <input
          autoFocus
          value={projectTitle}
          onChange={(event) => setProjectTitle(event.target.value)}
          placeholder="Name of the project"
          aria-label="New project"
          className={`${input} w-auto! flex-1 basis-56`}
        />
        <BusyButton busy={busy === "project"}>Add project</BusyButton>
        <button
          type="button"
          className={btnQuiet}
          onClick={() => setAdding(null)}
        >
          Cancel
        </button>
      </form>
    ) : (
      <button
        type="button"
        className={`${btnQuiet} -ml-2.5 mt-3`}
        onClick={() => open(goalId ?? LOOSE)}
      >
        Add a project
      </button>
    );

  const list = (shown: Project[]) =>
    shown.length ? (
      <ul className="space-y-7">
        {shown.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            next={
              scoreTasks(
                tasks.filter((task) => task.projectId === project.id),
              )[0]?.task
            }
          />
        ))}
      </ul>
    ) : null;

  return (
    <>
      <PageHeader
        title="Projects"
        note="Small daily actions, connected to what matters."
        hint={<Hint k="projects" />}
        aside={
          adding === GOAL ? null : (
            <button className={btnGhost} onClick={() => setAdding(GOAL)}>
              <Icon name="plus" />
              Add a goal
            </button>
          )
        }
      >
        {adding === GOAL ? (
          <form
            onSubmit={addGoal}
            className="mt-7 grid max-w-3xl items-end gap-4 sm:grid-cols-2"
          >
            <label className="space-y-1.5">
              <span className={label}>Goal</span>
              <input
                autoFocus
                value={goalTitle}
                onChange={(event) => setGoalTitle(event.target.value)}
                className={input}
              />
            </label>
            <label className="space-y-1.5">
              <span className={label}>Why it matters to you</span>
              <input
                value={goalWhy}
                onChange={(event) => setGoalWhy(event.target.value)}
                className={input}
              />
            </label>
            <div className="flex gap-2">
              <BusyButton busy={busy === "goal"}>Add goal</BusyButton>
              <button
                type="button"
                className={btnQuiet}
                onClick={() => setAdding(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : null}
        <ErrorText>{error}</ErrorText>
      </PageHeader>

      <Below>
        {failed ? (
          <LoadError
            message="Could not load your projects."
            onRetry={() => {
              mutateGoals();
              mutateProjects();
            }}
          />
        ) : null}

        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <>
            {goals.map((goal) => (
              <Goalpost key={goal.id} title={goal.title} why={goal.why}>
                {list(projects.filter((item) => item.goalId === goal.id))}
                {addProject(goal.id)}
              </Goalpost>
            ))}
            {failed ? null : (
              <Goalpost
                title={goals.length ? "Without a goal" : "Your projects"}
                why={
                  goals.length
                    ? "Fine on their own."
                    : "For anything bigger than one task. A goal can come later."
                }
              >
                {list(loose)}
                {addProject(null)}
              </Goalpost>
            )}
          </>
        )}
      </Below>
    </>
  );
}

/** A goal and why it matters, with its projects beside it. */
function Goalpost({
  title,
  why,
  children,
}: {
  title: string;
  why: string | null;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-x-16 gap-y-6 border-t border-rule pt-7 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div>
        <h2 className="display text-3xl leading-[1.05]">{title}</h2>
        {why ? <p className="mt-2 text-lg text-muted">{why}</p> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function ProjectRow({ project, next }: { project: Project; next?: Task }) {
  const { title, total, done } = project;
  return (
    <li>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="min-w-0 break-words text-xl font-semibold">{title}</h3>
        <span className="text-muted tabular-nums">
          {total ? `${done} of ${total} done` : "No tasks yet"}
        </span>
      </div>
      {total ? (
        <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-wash-strong">
          <div
            className="h-full rounded-full bg-ink"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      ) : (
        <p className="mt-1 text-muted">
          Open a task in{" "}
          <Link href="/inbox" className="underline underline-offset-4">
            Inbox
          </Link>{" "}
          to put it here.
        </p>
      )}
      {next ? (
        <p className="mt-2.5 break-words">
          <span className="text-muted">Next:</span> {next.title}
        </p>
      ) : total && done === total ? (
        <p className="mt-2.5">Every task here is done.</p>
      ) : null}
    </li>
  );
}
