import { auth } from "@/lib/auth";

/** Tells an MCP client where to sign in. Better Auth builds the document. */
export function GET(request: Request) {
  return auth.handler(request);
}
