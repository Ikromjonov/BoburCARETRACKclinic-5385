import { Hono } from "hono";
import { eq, like, or } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth, requireAdmin } from "../middleware/auth";

export const doctors = new Hono()
  .get("/", requireAuth, async (c) => {
    const search = c.req.query("search") || "";
    let query = db.select().from(schema.doctors);
    if (search) {
      const rows = await db
        .select()
        .from(schema.doctors)
        .where(
          or(
            like(schema.doctors.name, `%${search}%`),
            like(schema.doctors.specialty, `%${search}%`),
            like(schema.doctors.department, `%${search}%`)
          )
        );
      return c.json({ doctors: rows }, 200);
    }
    const rows = await query;
    return c.json({ doctors: rows }, 200);
  })
  .get("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const [doctor] = await db
      .select()
      .from(schema.doctors)
      .where(eq(schema.doctors.id, id));
    if (!doctor) return c.json({ message: "Not found" }, 404);
    return c.json({ doctor }, 200);
  })
  .post("/", requireAuth, requireAdmin, async (c) => {
    const body = await c.req.json();
    const [doctor] = await db.insert(schema.doctors).values(body).returning();
    return c.json({ doctor }, 201);
  })
  .put("/:id", requireAuth, requireAdmin, async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [doctor] = await db
      .update(schema.doctors)
      .set(body)
      .where(eq(schema.doctors.id, id))
      .returning();
    if (!doctor) return c.json({ message: "Not found" }, 404);
    return c.json({ doctor }, 200);
  })
  .delete("/:id", requireAuth, requireAdmin, async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.doctors).where(eq(schema.doctors.id, id));
    return c.json({ message: "Deleted" }, 200);
  });
