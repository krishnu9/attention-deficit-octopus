import { requireMcpAuth } from "@better-auth/mcp";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { getUserId } from "@/lib/api-auth";
import { auth } from "@/lib/auth";
import { READ_SCOPE, WRITE_SCOPE, mcpResource } from "@/lib/mcp/config";
import { connectionScopes } from "@/lib/mcp/connections";
import { createInkyServer } from "@/lib/mcp/server";

const resource = mcpResource();

// Serves the 2026 protocol, and older clients through the stateless fallback.
const handler = createMcpHandler(({ authInfo }) => {
  const userId = authInfo?.extra?.userId;
  if (typeof userId !== "string") throw new Error("mcp: no user");
  return createInkyServer(userId, authInfo!.scopes.includes(WRITE_SCOPE));
});

function serve(
  request: Request,
  caller: { userId: string; clientId: string; scopes: string[] },
) {
  return handler.fetch(request, {
    authInfo: {
      token: "",
      clientId: caller.clientId,
      scopes: caller.scopes,
      extra: { userId: caller.userId },
    },
  });
}

/** Tells the app to sign in again after the person disconnected it. */
function disconnected() {
  const metadata = new URL(
    `/.well-known/oauth-protected-resource${new URL(resource).pathname}`,
    resource,
  );
  return Response.json(
    {
      jsonrpc: "2.0",
      error: { code: -32000, message: "This app is no longer connected." },
      id: null,
    },
    {
      status: 401,
      headers: {
        "WWW-Authenticate": `Bearer error="invalid_token", resource_metadata="${metadata}", scope="${READ_SCOPE} ${WRITE_SCOPE}"`,
      },
    },
  );
}

const withOAuth = requireMcpAuth(
  auth,
  async (request, claims) => {
    const userId = claims.sub;
    const clientId = claims.azp;
    if (!userId || typeof clientId !== "string") return disconnected();

    const allowed = await connectionScopes(userId, clientId, claims.iat ?? 0);
    if (!allowed) return disconnected();

    const granted = String(claims.scope ?? "").split(" ");
    return serve(request, {
      userId,
      clientId,
      scopes: granted.filter((scope) => allowed.includes(scope)),
    });
  },
  {
    resource,
    requiredScopes: [READ_SCOPE],
    challengeScopes: [READ_SCOPE, WRITE_SCOPE],
  },
);

export async function POST(request: Request) {
  // Agent keys work too, for clients that send a fixed header. OAuth access
  // tokens are JWTs, which contain dots. Agent keys never do.
  const bearer = request.headers.get("authorization")?.match(/^Bearer (\S+)$/);
  if (bearer && !bearer[1].includes(".")) {
    const userId = await getUserId(request);
    if (userId) {
      return serve(request, {
        userId,
        clientId: "agent-key",
        scopes: [READ_SCOPE, WRITE_SCOPE],
      });
    }
  }
  return withOAuth(request);
}
