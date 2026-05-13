import { Hono } from "hono";
import { eq, like, or } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth, requireAdmin } from "../middleware/auth";

export const patients = new Hono()
  .get("/", requireAuth, async (c) => {
    const search = c.req.query("search") || "";
    if (search) {
      const rows = await db
        .select({
          id: schema.patients.id,
          name: schema.patients.name,
          dateOfBirth: schema.patients.dateOfBirth,
          gender: schema.patients.gender,
          phone: schema.patients.phone,
          address: schema.patients.address,
          doctorId: schema.patients.doctorId,
          createdAt: schema.patients.createdAt,
          doctorName: schema.doctors.name,
        })
        .from(schema.patients)
        .leftJoin(schema.doctors, eq(schema.patients.doctorId, schema.doctors.id))
        .where(
          or(
            like(schema.patients.name, `%${search}%`),
            like(schema.patients.phone, `%${search}%`)
          )
        );
      return c.json({ patients: rows }, 200);
    }
    const rows = await db
      .select({
        id: schema.patients.id,
        name: schema.patients.name,
        dateOfBirth: schema.patients.dateOfBirth,
        gender: schema.patients.gender,
        phone: schema.patients.phone,
        address: schema.patients.address,
        doctorId: schema.patients.doctorId,
        createdAt: schema.patients.createdAt,
        doctorName: schema.doctors.name,
      })
      .from(schema.patients)
      .leftJoin(schema.doctors, eq(schema.patients.doctorId, schema.doctors.id));
    return c.json({ patients: rows }, 200);
  })
  .get("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const [patient] = await db
      .select({
        id: schema.patients.id,
        name: schema.patients.name,
        dateOfBirth: schema.patients.dateOfBirth,
        gender: schema.patients.gender,
        phone: schema.patients.phone,
        address: schema.patients.address,
        doctorId: schema.patients.doctorId,
        createdAt: schema.patients.createdAt,
        doctorName: schema.doctors.name,
        doctorSpecialty: schema.doctors.specialty,
        doctorDepartment: schema.doctors.department,
        doctorPhone: schema.doctors.phone,
        doctorEmail: schema.doctors.email,
      })
      .from(schema.patients)
      .leftJoin(schema.doctors, eq(schema.patients.doctorId, schema.doctors.id))
      .where(eq(schema.patients.id, id));
    if (!patient) return c.json({ message: "Not found" }, 404);

    const diagnosesList = await db
      .select()
      .from(schema.diagnoses)
      .where(eq(schema.diagnoses.patientId, id));

    return c.json({ patient, diagnoses: diagnosesList }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const body = await c.req.json();
    const [patient] = await db.insert(schema.patients).values(body).returning();
    return c.json({ patient }, 201);
  })
  .put("/:id", requireAuth, requireAdmin, async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [patient] = await db
      .update(schema.patients)
      .set(body)
      .where(eq(schema.patients.id, id))
      .returning();
    if (!patient) return c.json({ message: "Not found" }, 404);
    return c.json({ patient }, 200);
  })
  .delete("/:id", requireAuth, requireAdmin, async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.diagnoses).where(eq(schema.diagnoses.patientId, id));
    await db.delete(schema.patients).where(eq(schema.patients.id, id));
    return c.json({ message: "Deleted" }, 200);
  });
