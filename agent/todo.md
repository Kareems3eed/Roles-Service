# Roles Service — TODO

## 🗂️ Project Setup
- [x] Initialize Node.js project with `npm init`
- [x] Configure TypeScript (`tsconfig.json`)
- [x] Install dependencies: `express`, `mongoose`, `jsonwebtoken`, `dotenv`, `zod`
- [x] Install dev dependencies: `typescript`, `ts-node`, `nodemon`, `@types/*`
- [x] Set up `src/` folder structure (`config`, `controllers`, `middlewares`, `models`, `routes`, `seeders`, `services`)
- [x] Create `.env.example` with all required variables
- [x] Configure `nodemon.json` for dev hot-reload

---

## ⚙️ Config Layer
- [x] `src/config/env.ts` — Load and validate all env vars (PORT, MONGODB_URI, JWT_ACCESS_SECRET, INTERNAL_SECRET)
- [x] `src/config/database.ts` — Mongoose connect function with error handling

---

## 🗃️ Models
- [x] `src/models/Role.ts` — Mongoose schema: `name` (unique, indexed, lowercase), `description` (string), `createdAt`, `updatedAt`
- [x] Add unique index on `name`
- [x] Enable `timestamps: true` on schema

---

## 🌱 Seeder
- [x] `src/seeders/roles.seeder.ts`
  - [x] Define seed data: `user` role with description, `admin` role with description
  - [x] Use `updateOne` with `upsert: true` on `name` field — idempotent, safe to run on every startup
  - [x] Export `seedRoles()` async function
- [x] Call `seedRoles()` in `server.ts` after DB connection is established

---

## 🛡️ Middlewares
- [x] `src/middlewares/authenticate.ts` — Extract Bearer token → verify JWT using `JWT_ACCESS_SECRET` → attach `req.user` → 401 if invalid
- [x] `src/middlewares/requireRole.ts` — Check `req.user.role` matches required role → 403 if mismatch
- [x] `src/middlewares/allowInternalOrAuthenticated.ts` — Accept either valid Bearer JWT **or** valid `x-internal-secret` header → 401 if neither is present/valid
- [x] `src/middlewares/validate.ts` — Generic Zod schema validation middleware for request body
- [x] `src/middlewares/errorHandler.ts` — Global Express error handler, consistent JSON error shape

---

## 📋 Validation Schemas
- [x] `src/schemas/role.schemas.ts`
  - [x] `createRoleSchema` — `name` (required, lowercase letters only, min 2 chars), `description` (required, non-empty string)

---

## 🧠 Services
- [x] `src/services/roles.service.ts`
  - [x] `getAllRoles()` — Find all roles → return array
  - [x] `getRoleByName(name)` — Find role by name → return role or null
  - [x] `createRole(name, description)` — Check name uniqueness → create role doc → return created role

---

## 🎮 Controllers
- [x] `src/controllers/roles.controller.ts`
  - [x] `getAllRoles` handler — call `rolesService.getAllRoles` → return 200 with array
  - [x] `getRoleByName` handler — call `rolesService.getRoleByName` → return 200 or 404
  - [x] `createRole` handler — validate body → call `rolesService.createRole` → return 201 or 409

---

## 🛣️ Routes
- [x] `src/routes/roles.routes.ts`
  - [x] `GET /` — `authenticate` middleware → `getAllRoles`
  - [x] `GET /:name` — `allowInternalOrAuthenticated` middleware → `getRoleByName`
  - [x] `POST /` — `authenticate` + `requireRole("admin")` middlewares → `createRole`
- [x] Mount routes under `/api/roles` in `app.ts`

---

## 📘 Swagger Documentation
- [x] Install `swagger-ui-express`, `swagger-jsdoc`
- [x] `src/config/swagger.ts` — Swagger definition config
- [x] Annotate `GET /` — Bearer auth, 200/401 responses, role array schema
- [x] Annotate `GET /:name` — Bearer auth OR x-internal-secret, 200/401/404 responses, role schema
- [x] Annotate `POST /` — Bearer auth (admin), request body schema, 201/400/401/403/409 responses
- [x] Add note on `GET /:name` that it also accepts `x-internal-secret` for internal service calls
- [x] Mount Swagger UI at `GET /api/roles/docs`

---

## 🌐 App Entry Point
- [x] `src/app.ts` — Create Express app, register middlewares (JSON parser, CORS), mount routes, mount Swagger, mount error handler
- [x] `src/server.ts` — Connect DB → run `seedRoles()` → start Express server

---

## 🐳 Docker
- [x] Write `Dockerfile` (multi-stage: build + production)
- [x] Add `.dockerignore`
- [x] Verify service starts correctly inside container and seeds run on boot
- [x] Add service definition to root `docker-compose.yml` (ports, env, depends_on mongo)

---

## 📄 README
- [x] Service description
- [x] Environment variables table
- [x] How to run locally (with and without Docker)
- [x] API endpoints summary
- [x] Seeder behavior explanation
- [x] Design decisions section (`allowInternalOrAuthenticated` pattern, idempotent seeding)
