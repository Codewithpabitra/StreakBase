import session from "express-session";
import MongoStore from "connect-mongo";

import { env } from "./env.js";

export const sessionMiddleware = session({
  name: "streakbase.sid",

  secret: env.SESSION_SECRET,

  resave: false,
  saveUninitialized: false,

  store: MongoStore.create({
    mongoUrl: env.MONGODB_URI,
    collectionName: "sessions",
    ttl: 60 * 60 * 24 * 7,
  }),

  cookie: {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
});