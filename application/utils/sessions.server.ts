import { createCookieSessionStorage } from "react-router";
import type { SessionData, SessionFlashData } from "~/types/sessions";

const { commitSession, destroySession, getSession } =
  createCookieSessionStorage<SessionData, SessionFlashData>({
    cookie: {
      name: "__session",
    },
  });

export { commitSession, destroySession, getSession };
