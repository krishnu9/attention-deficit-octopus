"use client";

import { useState } from "react";
import useSWR from "swr";
import { api, fetcher, type Goal, type Project } from "@/lib/client";
import {
  Below,
  BusyButton,
  ErrorText,
  LoadError,
  PageHeader,
  Section,
  Skeleton,
  btnGhost,
  input,
  select,
} from "@/components/ui";
import { Hint } from "@/components/hint";
import { useBusy } from "@/components/use-busy";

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

  const [goalTitle, setGoalTitle] = useState("");
  const [goalWhy, setGoalWhy] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectGoal, setProjectGoal] = useState("");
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
      mutateGoals();
    });
  }

  async function addProject(event: React.FormEvent) {
    event.preventDefault();
    if (!projectTitle.trim()) return;
    await run("project", async () => {
      await api("/api/v1/projects", {
        method: "POST",
        body: JSON.stringify({
          title: projectTitle.trim(),
          goalId: projectGoal || null,
        }),
      });
      setProjectTitle("");
      mutateProjects();
    });
  }

  const goalName = (id: string | null) =>
    goals.find((goal) => goal.id === id)?.title ?? null;

  return (
    <>
      <PageHeader
        title="Projects"
        note="Small daily actions, connected to what matters."
      />

      <Below>
        {goalsError ? (
          <LoadError
            message="Could not load goals."
            onRetry={() => mutateGoals()}
          />
        ) : null}
        {projectsError ? (
          <LoadError
            message="Could not load projects."
            onRetry={() => mutateProjects()}
          />
        ) : null}

        <ErrorText>{error}</ErrorText>

        <Section title="Goals" hint={<Hint k="goals" />}>
          <div className="-mt-3 divide-y divide-rule" aria-busy={loadingGoals}>
            {loadingGoals ? <Skeleton className="h-16 w-full" /> : null}
            {goals.map((goal) => (
              <div key={goal.id} className="py-3">
                <p className="text-xl font-medium">{goal.title}</p>
                {goal.why ? <p className="text-muted">{goal.why}</p> : null}
              </div>
            ))}
            {!loadingGoals && !goalsError && goals.length === 0 ? (
              <p className="py-3 text-muted">No goals yet.</p>
            ) : null}
          </div>
          <form
            onSubmit={addGoal}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={goalTitle}
              onChange={(event) => setGoalTitle(event.target.value)}
              placeholder="Goal"
              aria-label="New goal"
              className={input}
            />
            <input
              value={goalWhy}
              onChange={(event) => setGoalWhy(event.target.value)}
              placeholder="Why it matters"
              aria-label="Why the goal matters"
              className={input}
            />
            <BusyButton
              className={`${btnGhost} shrink-0 whitespace-nowrap`}
              busy={busy === "goal"}
            >
              {busy === "goal" ? "Adding" : "Add goal"}
            </BusyButton>
          </form>
        </Section>

        <Section title="Projects" hint={<Hint k="projects" />}>
          <div
            className="-mt-3 divide-y divide-rule"
            aria-busy={loadingProjects}
          >
            {loadingProjects ? (
              <>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </>
            ) : null}
            {projects.map((project) => {
              const pct = project.total
                ? Math.round((project.done / project.total) * 100)
                : 0;
              return (
                <div key={project.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xl font-medium">{project.title}</p>
                    <span className="shrink-0 text-[0.9375rem] text-muted">
                      {project.total
                        ? `${project.done} of ${project.total} done`
                        : "No tasks yet"}
                    </span>
                  </div>
                  {goalName(project.goalId) ? (
                    <p className="text-[0.9375rem] text-muted">
                      {goalName(project.goalId)}
                    </p>
                  ) : null}
                  <div className="mt-3 h-3 w-full overflow-hidden rounded-[0.25rem] bg-rule">
                    <div
                      className="h-3 bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {!loadingProjects && !projectsError && projects.length === 0 ? (
              <p className="py-3 text-muted">No projects yet.</p>
            ) : null}
          </div>
          <form
            onSubmit={addProject}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={projectTitle}
              onChange={(event) => setProjectTitle(event.target.value)}
              placeholder="Project"
              aria-label="New project"
              className={input}
            />
            <select
              value={projectGoal}
              onChange={(event) => setProjectGoal(event.target.value)}
              aria-label="Goal for the new project"
              className={select}
            >
              <option value="">No goal</option>
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.title}
                </option>
              ))}
            </select>
            <BusyButton
              className={`${btnGhost} shrink-0 whitespace-nowrap`}
              busy={busy === "project"}
            >
              {busy === "project" ? "Adding" : "Add project"}
            </BusyButton>
          </form>
        </Section>
      </Below>
    </>
  );
}
