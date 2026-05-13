import { Hono } from "hono";
import { eq, like, or } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth, requireAdmin } from "../middleware/auth";

export const diagnoses = new Hono()
  .get("/", requireAuth, async (c) => {
    const search = c.req.query("search") || "";
    const patientId = c.req.query("patientId");

    let rows;
    if (patientId) {
      rows = await db
        .select({
          id: schema.diagnoses.id,
          icdCode: schema.diagnoses.icdCode,
          description: schema.diagnoses.description,
          severity: schema.diagnoses.severity,
          notes: schema.diagnoses.notes,
          patientId: schema.diagnoses.patientId,
          createdAt: schema.diagnoses.createdAt,
          patientName: schema.patients.name,
        })
        .from(schema.diagnoses)
        .leftJoin(schema.patients, eq(schema.diagnoses.patientId, schema.patients.id))
        .where(eq(schema.diagnoses.patientId, parseInt(patientId)));
    } else if (search) {
      rows = await db
        .select({
          id: schema.diagnoses.id,
          icdCode: schema.diagnoses.icdCode,
          description: schema.diagnoses.description,
          severity: schema.diagnoses.severity,
          notes: schema.diagnoses.notes,
          patientId: schema.diagnoses.patientId,
          createdAt: schema.diagnoses.createdAt,
          patientName: schema.patients.name,
        })
        .from(schema.diagnoses)
        .leftJoin(schema.patients, eq(schema.diagnoses.patientId, schema.patients.id))
        .where(
          or(
            like(schema.diagnoses.icdCode, `%${search}%`),
            like(schema.diagnoses.description, `%${search}%`)
          )
        );
    } else {
      rows = await db
        .select({
          id: schema.diagnoses.id,
          icdCode: schema.diagnoses.icdCode,
          description: schema.diagnoses.description,
          severity: schema.diagnoses.severity,
          notes: schema.diagnoses.notes,
          patientId: schema.diagnoses.patientId,
          createdAt: schema.diagnoses.createdAt,
          patientName: schema.patients.name,
        })
        .from(schema.diagnoses)
        .leftJoin(schema.patients, eq(schema.diagnoses.patientId, schema.patients.id));
    }
    return c.json({ diagnoses: rows }, 200);
  })
  .get("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const [diagnosis] = await db
      .select()
      .from(schema.diagnoses)
      .where(eq(schema.diagnoses.id, id));
    if (!diagnosis) return c.json({ message: "Not found" }, 404);
    return c.json({ diagnosis }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const body = await c.req.json();
    const [diagnosis] = await db.insert(schema.diagnoses).values(body).returning();
    return c.json({ diagnosis }, 201);
  })
  .put("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [diagnosis] = await db
      .update(schema.diagnoses)
      .set(body)
      .where(eq(schema.diagnoses.id, id))
      .returning();
    if (!diagnosis) return c.json({ message: "Not found" }, 404);
    return c.json({ diagnosis }, 200);
  })
  .delete("/:id", requireAuth, requireAdmin, async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.diagnoses).where(eq(schema.diagnoses.id, id));
    return c.json({ message: "Deleted" }, 200);
  });
