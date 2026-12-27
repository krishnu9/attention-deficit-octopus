export const ACCESS = ["pending", "approved", "declined"] as const;
/** Whether a person may use the app. New accounts start as pending. */
export type Access = (typeof ACCESS)[number];

export type Person = {
  id: string;
  name: string;
  email: string;
  access: Access;
  createdAt: string;
};

type Env = Record<string, string | undefined>;

function ownerEmail(env: Env) {
  return env.OWNER_EMAIL?.trim().toLowerCase() || null;
}

/** True when this address belongs to the person who approves accounts. */
export function isOwnerEmail(email: string, env: Env = process.env) {
  return email.toLowerCase() === ownerEmail(env);
}

/** The owner decides who gets in. They need a working account themselves. */
export function isOwner(
  user: { email: string; access?: string | null },
  env: Env = process.env,
) {
  return user.access === "approved" && isOwnerEmail(user.email, env);
}

/**
 * Google credentials, or null when Google sign-in is off. It also needs an
 * owner, because without one nobody could approve the people who sign up.
 */
export function googleCredentials(env: Env = process.env) {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  return clientId && clientSecret && ownerEmail(env)
    ? { clientId, clientSecret }
    : null;
}
