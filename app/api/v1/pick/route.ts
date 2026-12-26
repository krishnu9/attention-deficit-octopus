import { badRequest, getUserId, unauthorized } from "@/lib/api-auth";
import { pickTask } from "@/lib/data";
import { TASK_ENERGIES, isOneOf, isUuid } from "@/lib/validation";

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) return unauthorized();

  const url = new URL(request.url);
  const energy = url.searchParams.get("energy") ?? undefined;
  if (energy !== undefined && !isOneOf(energy, TASK_ENERGIES)) {
    return badRequest("energy is invalid");
  }
  const exclude = (url.searchParams.get("exclude") ?? "")
    .split(",")
    .filter(Boolean);
  if (!exclude.every(isUuid)) {
    return badRequest("exclude must be a comma-separated list of UUIDs");
  }
  return Response.json(await pickTask(userId, energy, exclude));
}
