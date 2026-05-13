import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth, requireAdmin } from "../middleware/auth";

export const users = new Hono()
  .get("/", requireAuth, requireAdmin, async (c) => {
    const rows = await db
      .select({
        id: schema.user.id,
        name: schema.user.name,
        email: schema.user.email,
        role: (schema.user as any).role,
        createdAt: schema.user.createdAt,
      })
      .from(schema.user);
    return c.json({ users: rows }, 200);
  })
  .put("/:id/role", requireAuth, requireAdmin, async (c) => {
    const id = c.req.param("id");
    const { role } = await c.req.json();
    await db
      .update(schema.user as any)
      .set({ role })
      .where(eq(schema.user.id, id));
    return c.json({ message: "Role updated" }, 200);
  });
