import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { requireAuth } from "../middleware/auth";
import { sql } from "drizzle-orm";

export const stats = new Hono()
  .get("/", requireAuth, async (c) => {
    const [{ count: doctorCount }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.doctors);
    const [{ count: patientCount }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.patients);
    const [{ count: diagnosisCount }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.diagnoses);

    const recentPatients = await db
      .select()
      .from(schema.patients)
      .orderBy(sql`${schema.patients.createdAt} DESC`)
      .limit(5);

    const recentDiagnoses = await db
      .select({
        id: schema.diagnoses.id,
        icdCode: schema.diagnoses.icdCode,
        description: schema.diagnoses.description,
        severity: schema.diagnoses.severity,
        createdAt: schema.diagnoses.createdAt,
        patientName: schema.patients.name,
      })
      .from(schema.diagnoses)
      .leftJoin(schema.patients, sql`${schema.diagnoses.patientId} = ${schema.patients.id}`)
      .orderBy(sql`${schema.diagnoses.createdAt} DESC`)
      .limit(5);

    return c.json(
      {
        doctorCount,
        patientCount,
        diagnosisCount,
        recentPatients,
        recentDiagnoses,
      },
      200
    );
  });
