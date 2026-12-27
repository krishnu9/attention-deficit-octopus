import { ACCESS, isOwner } from "@/lib/access";
import { badRequest, sessionUser, unauthorized } from "@/lib/api-auth";
import { listPeople, setAccess } from "@/lib/people";

// Dashboard session only. An agent key must not decide who gets in.

export async function GET(request: Request) {
  const user = await sessionUser(request);
  if (!user) return unauthorized();
  // The app asks this for everyone, so "not the owner" is a normal answer.
  return Response.json({ people: isOwner(user) ? await listPeople() : null });
}

export async function PATCH(request: Request) {
  const user = await sessionUser(request);
  if (!user) return unauthorized();
  if (!isOwner(user)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.id !== "string" || !ACCESS.includes(body.access)) {
    return badRequest("id and access are required");
  }
  if (body.id === user.id) {
    return badRequest("you cannot change your own access");
  }
  if (!(await setAccess(body.id, body.access))) {
    return Response.json({ error: "not found" }, { status: 404 });
  }
  return Response.json({ ok: true });
}
