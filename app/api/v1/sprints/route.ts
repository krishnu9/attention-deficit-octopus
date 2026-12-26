import { badRequest, getUserId, unauthorized } from "@/lib/api-auth";
import {
  activeSprint,
  setSprintLength,
  startSprint,
  updateSprint,
} from "@/lib/data";
import { MAX_PLANNED_MIN } from "@/lib/sprints";
import { SPRINT_KINDS, isInteger, isMinutes, isOneOf, isTextOrNull, isUuid } from "@/lib/validation";

function isPlannedMin(value: unknown): value is number | null {
  return (
    value === null ||
    (isInteger(value) && value >= 1 && value <= MAX_PLANNED_MIN)
  );
}

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) return unauthorized();
  return Response.json({ active: await activeSprint(userId) });
}

export async function POST(request: Request) {
  const userId = await getUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json().catch(() => ({}));
  if (body.kind !== undefined && !isOneOf(body.kind, SPRINT_KINDS)) {
    return badRequest("kind is invalid");
  }
  if (body.taskId != null && !isUuid(body.taskId)) {
    return badRequest("taskId must be a UUID");
  }

  if (body.plannedMin !== undefined && !isPlannedMin(body.plannedMin)) {
    return badRequest(`plannedMin must be 1 to ${MAX_PLANNED_MIN}`);
  }

  const row = await startSprint(userId, {
    taskId: body.taskId,
    kind: body.kind,
    plannedMin: body.plannedMin,
  });
  if (!row) {
    return Response.json(
      { error: "a sprint is already running" },
      { status: 409 },
    );
  }
  return Response.json(row, { status: 201 });
}

export async function PATCH(request: Request) {
  const userId = await getUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!isUuid(body?.id)) return badRequest("id is required");

  // With plannedMin the sprint keeps running and only its countdown changes.
  if (body.plannedMin !== undefined) {
    if (!isPlannedMin(body.plannedMin)) {
      return badRequest(`plannedMin must be 1 to ${MAX_PLANNED_MIN}`);
    }
    const extended = await setSprintLength(userId, body.id, body.plannedMin);
    if (!extended) return Response.json({ error: "not found" }, { status: 404 });
    return Response.json(extended);
  }

  if (
    body.focusRating != null &&
    (!isInteger(body.focusRating) ||
      body.focusRating < 1 ||
      body.focusRating > 5)
  ) {
    return badRequest("focusRating must be 1 to 5");
  }
  if (body.notes !== undefined && !isTextOrNull(body.notes)) {
    return badRequest("notes must be text");
  }

  if (body.minutes !== undefined && !isMinutes(body.minutes)) {
    return badRequest("minutes must be a whole number, zero or more");
  }

  const result = await updateSprint(userId, body.id, {
    minutes: body.minutes,
    focusRating: body.focusRating,
    notes: body.notes,
  });
  if (result.error === "too long") {
    return badRequest("minutes cannot be more than the time since the start");
  }
  if (result.error) {
    return Response.json({ error: result.error }, { status: 404 });
  }
  return Response.json(result.row);
}
