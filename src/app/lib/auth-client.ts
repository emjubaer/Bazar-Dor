import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Must be NEXT_PUBLIC_* — server-only BETTER_AUTH_URL is not exposed to the browser.
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
});