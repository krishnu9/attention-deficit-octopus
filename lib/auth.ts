import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { apiKey } from "@better-auth/api-key";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { mcp } from "@better-auth/mcp";
import { jwt } from "better-auth/plugins";
import { googleCredentials, isOwnerEmail } from "./access";
import { getDb, schema } from "./db";
import { READ_SCOPE, WRITE_SCOPE, mcpResource } from "./mcp/config";

const google = googleCredentials();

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
  // Anyone may sign up with Google. They wait until the owner approves them.
  socialProviders: google
    ? { google: { ...google, prompt: "select_account" } }
    : {},
  account: {
    accountLinking: {
      // Seeded accounts never verified their address. This is safe only while
      // password sign-up is off: a stranger cannot reserve someone's address.
      requireLocalEmailVerified: false,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            access:
              user.emailVerified && isOwnerEmail(user.email)
                ? "approved"
                : "pending",
          },
        }),
      },
    },
  },
  user: {
    additionalFields: {
      calendarId: { type: "string", required: false },
      timezone: { type: "string", required: false },
      highlightTime: { type: "string", required: false },
      microTime: { type: "string", required: false },
      dueTime: { type: "string", required: false },
      // Only the owner changes this, through /api/people.
      access: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "pending",
      },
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
