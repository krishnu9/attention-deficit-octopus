import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { apiKey } from "@better-auth/api-key";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { mcp } from "@better-auth/mcp";
import { jwt } from "better-auth/plugins";
import { getDb, schema } from "./db";
import { READ_SCOPE, WRITE_SCOPE, mcpResource } from "./mcp/config";

export const auth = betterAuth({
  database: drizzleAdapter(getDb(), { provider: "pg", schema }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    // Public sign-up stays off. The seed script sets ALLOW_SIGNUP locally only.
    disableSignUp: !(
      process.env.ALLOW_SIGNUP === "true" &&
      process.env.NODE_ENV !== "production"
    ),
  },
  user: {
    additionalFields: {
      calendarId: { type: "string", required: false },
      timezone: { type: "string", required: false },
      highlightTime: { type: "string", required: false },
      microTime: { type: "string", required: false },
      dueTime: { type: "string", required: false },
    },
  },
  // Session JWTs would share a signing key with the access tokens below.
  disabledPaths: ["/token"],
  plugins: [
    apiKey({ rateLimit: { enabled: false } }),
    jwt({ disableSettingJwtHeader: true }),
    // Sign-in for Claude, ChatGPT, and other MCP clients. They identify
    // themselves with a metadata document, so open registration stays off.
    mcp({
      loginPage: "/login",
      consentPage: "/consent",
      resource: mcpResource(),
      scopes: ["offline_access", READ_SCOPE, WRITE_SCOPE],
      grantTypes: ["authorization_code", "refresh_token"],
    }),
    cimd({
      fetchClientMetadataResource,
      metadataProfile: "mcp-2026-07-28",
    }),
  ],
});
