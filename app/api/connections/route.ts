import { badRequest, unauthorized } from "@/lib/api-auth";
import { auth } from "@/lib/auth";
import { disconnect, listConnections } from "@/lib/mcp/connections";

// Dashboard session only. An agent key must not manage connected apps.
async function sessionUserId(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}

export async function GET(request: Request) {
  const userId = await sessionUserId(request);
  if (!userId) return unauthorized();
  return Response.json(await listConnections(userId));
}

export async function DELETE(request: Request) {
  const userId = await sessionUserId(request);
  if (!userId) return unauthorized();

  const body = await request.json().catch(() => null);
  if (typeof body?.clientId !== "string") {
    return badRequest("clientId is required");
  }
  if (!(await disconnect(userId, body.clientId))) {
    return Response.json({ error: "not found" }, { status: 404 });
  }
  return Response.json({ ok: true });
}
