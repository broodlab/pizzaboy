import { config } from "dotenv";
import { createCookieSessionStorage } from "react-router";
import type { SessionData, SessionFlashData } from "~/types/sessions";

config({ path: ".env.development" });

const sessionSecret = process.env.SESSION_SECRET;
if (sessionSecret === undefined) {
  throw new Error("The SESSION_SECRET environment variable is required.");
}

const { commitSession, destroySession, getSession } =
  createCookieSessionStorage<SessionData, SessionFlashData>({
    cookie: {
      httpOnly: true,
      name: "__session",
      secrets: [sessionSecret],
    },
  });

export { commitSession, destroySession, getSession };
