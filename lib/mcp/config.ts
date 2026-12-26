/** What a connected app may do. The consent page shows one line for each. */
export const READ_SCOPE = "inky:read";
export const WRITE_SCOPE = "inky:write";

export const MCP_PATH = "/api/mcp";

const LOCAL_ORIGIN = "http://localhost:3000";

/**
 * The public URL of the MCP endpoint. Access tokens are bound to it.
 *
 * OAuth needs HTTPS or a loopback host. For any other origin, such as a LAN
 * address in development, the local URL keeps the rest of the app running and
 * only the connector is unavailable.
 */
export function mcpResource(baseUrl = process.env.BETTER_AUTH_URL) {
  if (!baseUrl || !URL.canParse(baseUrl)) return LOCAL_ORIGIN + MCP_PATH;
  const { origin, protocol, hostname } = new URL(baseUrl);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  return (protocol === "https:" || loopback ? origin : LOCAL_ORIGIN) + MCP_PATH;
}
