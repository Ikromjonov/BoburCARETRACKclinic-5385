# CareTrack TYBT - Task Progress

## Status: IN PROGRESS

## Completed
- [x] app_init
- [x] design.md written
- [x] schema.ts (doctors, patients, diagnoses)
- [x] auth-schema.ts generated
- [x] auth.ts created

## In Progress
- [ ] Add role field to user table (auth-schema patch)
- [ ] Restore export in schema.ts
- [ ] db:push
- [ ] API routes (doctors, patients, diagnoses, stats)
- [ ] Auth middleware + role middleware
- [ ] Hono index.ts (mount auth + routes)
- [ ] Web auth client
- [ ] Pages: Login, Dashboard, Doctors, Patients, Patient Profile, Diagnoses
- [ ] Sidebar layout
- [ ] Role-based access (Admin, Clinician, Receptionist)
- [ ] Seed data
- [ ] Build & test

## Key Decisions
- Roles stored in user.role field (admin/clinician/receptionist)
- Role added to Better Auth user table via extra fields
- Design: blue (#2563EB) sidebar, white content, wave auth bg
