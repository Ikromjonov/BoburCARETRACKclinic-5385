import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { authMiddleware } from "./middleware/auth";
import { doctors } from "./routes/doctors";
import { patients } from "./routes/patients";
import { diagnoses } from "./routes/diagnoses";
import { stats } from "./routes/stats";
import { users } from "./routes/users";

const app = new Hono()
  .use(cors({ origin: "*", credentials: true }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use("*", authMiddleware)
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .route("/doctors", doctors)
  .route("/patients", patients)
  .route("/diagnoses", diagnoses)
  .route("/stats", stats)
  .route("/users", users);

export type AppType = typeof app;
export default app;
