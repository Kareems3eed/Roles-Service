# Roles Service — Agent Rules

## 🎯 Service Identity
You are building the **Roles Service** — a standalone Express + TypeScript microservice that is the single source of truth for role definitions in the system. It stores role metadata, seeds the two required roles (`user` and `admin`) on startup, and serves validation queries from the User Service. It does NOT connect to RabbitMQ. It does NOT call any other service.

---

## 📁 Enforced Project Structure
Always generate files in exactly this structure. Never deviate:

```
roles-service/
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   └── database.ts
│   ├── controllers/
│   │   └── roles.controller.ts
│   ├── middlewares/
│   │   ├── authenticate.ts
│   │   ├── requireRole.ts
│   │   ├── allowInternalOrAuthenticated.ts
│   │   ├── validate.ts
│   │   └── errorHandler.ts
│   ├── models/
│   │   └── Role.ts
│   ├── routes/
│   │   └── roles.routes.ts
│   ├── schemas/
│   │   └── role.schemas.ts
│   ├── seeders/
│   │   └── roles.seeder.ts
│   ├── services/
│   │   └── roles.service.ts
│   ├── utils/
│   │   └── jwt.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .dockerignore
├── Dockerfile
├── nodemon.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙️ Environment Variables
Always read from `src/config/env.ts`. Never access `process.env` directly anywhere else.

```typescript
// src/config/env.ts
import dotenv from 'dotenv';
dotenv.config();

export const env = {
  PORT: process.env.PORT || '3003',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/roles-service',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
  INTERNAL_SECRET: process.env.INTERNAL_SECRET!,
};

const required = ['JWT_ACCESS_SECRET', 'INTERNAL_SECRET'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`);
}
```

`.env.example` must include every key above with placeholder values.

---

## 🗃️ MongoDB Model Rules

### Role Model
```typescript
// src/models/Role.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IRole extends Document {
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const RoleSchema = new Schema<IRole>({
  name:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true },
}, { timestamps: true });

RoleSchema.index({ name: 1 }, { unique: true });

export const Role = mongoose.model<IRole>('Role', RoleSchema);
```

---

## 🌱 Seeder Rules (`src/seeders/roles.seeder.ts`)

The seeder is the most important startup behavior in this service. Get it exactly right.

```typescript
import { Role } from '../models/Role';

const DEFAULT_ROLES = [
  {
    name: 'user',
    description: 'Standard authenticated user with access to their own profile.',
  },
  {
    name: 'admin',
    description: 'Administrator with full access to user management endpoints.',
  },
];

export const seedRoles = async (): Promise<void> => {
  for (const roleData of DEFAULT_ROLES) {
    await Role.updateOne(
      { name: roleData.name },
      { $setOnInsert: roleData },
      { upsert: true }
    );
  }
  console.log('[Seeder] Default roles seeded successfully.');
};
```

**Rules:**
- Use `$setOnInsert` with `upsert: true` so existing roles are NEVER overwritten — only inserted if missing
- Must be called in `server.ts` AFTER the MongoDB connection is established and BEFORE the Express server starts
- Must be idempotent — safe to run on every restart with zero side effects
- If seeding fails, log the error and `process.exit(1)` — the service cannot operate without its core data

---

## 🔧 Utility Rules

### jwt.ts
```typescript
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
};
```
Only verify — never sign tokens in this service.

---

## 🛡️ Middleware Rules

### authenticate.ts
```typescript
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyAccessToken(token);
    req.user = { userId: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
```

Extend Express `Request` type in `src/types/express.d.ts`:
```typescript
declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; email: string; role: string };
    }
  }
}
```

### requireRole.ts
```typescript
export const requireRole = (role: string) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden: insufficient role' });
    next();
  };
```

### allowInternalOrAuthenticated.ts
This is the key middleware for `GET /:name`. It allows EITHER a valid JWT Bearer token OR a valid `x-internal-secret` header — whichever is present. If neither is valid, return 401.

```typescript
export const allowInternalOrAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  // Check internal secret first (service-to-service calls)
  const secret = req.headers['x-internal-secret'];
  if (secret && secret === env.INTERNAL_SECRET) {
    return next();
  }

  // Fall back to JWT auth (user-facing calls)
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const payload = verifyAccessToken(token);
      req.user = { userId: payload.sub, email: payload.email, role: payload.role };
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  return res.status(401).json({ error: 'Authentication required' });
};
```

### validate.ts
Same Zod-based pattern — `safeParse` on `req.body`, return `400` with `fieldErrors` on failure.

### errorHandler.ts
Define and use `AppError`, `ConflictError`, `NotFoundError` classes. Always return `{ error: string; details?: unknown }`.

---

## 📋 Validation Schemas (`src/schemas/role.schemas.ts`)

```typescript
export const createRoleSchema = z.object({
  name: z
    .string()
    .min(2, 'Role name must be at least 2 characters')
    .regex(/^[a-z]+$/, 'Role name must contain only lowercase letters'),
  description: z.string().min(1, 'Description is required').trim(),
});
```

---

## 🧠 Service Layer Rules (`roles.service.ts`)

### `getAllRoles()`
1. Return all role documents
2. Return array — never return empty with an error

### `getRoleByName(name)`
1. Query `Role.findOne({ name: name.toLowerCase() })`
2. Return role doc or `null`

### `createRole(name, description)`
1. Check if a role with this name already exists — if yes, throw `ConflictError('Role already exists')`
2. Create and save the role document
3. Return the created role

---

## 🎮 Controller Rules (`roles.controller.ts`)

Controllers are thin — no business logic.

```typescript
export const getAllRoles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roles = await rolesService.getAllRoles();
    res.status(200).json(roles);
  } catch (error) { next(error); }
};

export const getRoleByName = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const role = await rolesService.getRoleByName(req.params.name);
    if (!role) return res.status(404).json({ error: 'Role not found' });
    res.status(200).json(role);
  } catch (error) { next(error); }
};

export const createRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const role = await rolesService.createRole(req.body.name, req.body.description);
    res.status(201).json(role);
  } catch (error) { next(error); }
};
```

---

## 🛣️ Routes Rules

```
GET  /api/roles/     → authenticate                              → getAllRoles
GET  /api/roles/:name → allowInternalOrAuthenticated             → getRoleByName
POST /api/roles/     → authenticate → requireRole('admin') → validate(createRoleSchema) → createRole
GET  /api/roles/docs → Swagger UI
```

**Route ordering is critical:** Mount `GET /` and `POST /` BEFORE `GET /:name` to prevent ambiguity. Mount Swagger at `/api/roles/docs` — do this BEFORE the `/:name` dynamic route to prevent Swagger path from being swallowed by the param handler.

---

## 📘 Swagger Rules

- Mount Swagger UI at `GET /api/roles/docs`
- Define reusable schemas: `RoleResponse`, `CreateRoleRequest`, `ErrorResponse`
- `GET /` — requires Bearer auth, returns array of `RoleResponse`
- `GET /:name` — note in description that it accepts Bearer JWT **or** `x-internal-secret` header; returns `RoleResponse` or 404
- `POST /` — requires Bearer auth + admin role; request body `CreateRoleRequest`; returns 201/400/401/403/409

---

## 📡 Response Shape Rules

```typescript
// GET / → array
[{ id: string; name: string; description: string; createdAt: string }]

// GET /:name → single
{ id: string; name: string; description: string; createdAt: string }

// POST / → created role
{ id: string; name: string; description: string; createdAt: string }

// All errors
{ error: string; details?: unknown }
```

---

## 🐳 Docker Rules

### Dockerfile (multi-stage)
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
EXPOSE 3003
CMD ["node", "dist/server.js"]
```

### .dockerignore
```
node_modules
dist
.env
```

---

## 🔁 Startup Sequence (`server.ts`)
```
1. Validate env vars (throws on missing secrets)
2. Connect to MongoDB
3. Run seedRoles() — seed default roles (exit on failure)
4. Start Express server
```

```typescript
// server.ts
import { connectDB } from './config/database';
import { seedRoles } from './seeders/roles.seeder';
import app from './app';
import { env } from './config/env';

const start = async () => {
  await connectDB();
  await seedRoles();
  app.listen(env.PORT, () => {
    console.log(`[Roles Service] Running on port ${env.PORT}`);
  });
};

start().catch((err) => {
  console.error('[Roles Service] Startup failed:', err);
  process.exit(1);
});
```

---

## 🔐 Security Rules — NEVER Violate

- NEVER allow an unauthenticated request (no JWT and no internal secret) to reach any endpoint
- NEVER allow a non-admin user to call `POST /` to create roles
- NEVER allow the `x-internal-secret` bypass on `GET /` or `POST /` — only on `GET /:name`
- NEVER allow duplicate role names — enforce at both service layer and MongoDB unique index level
- NEVER skip the seeder — the service must not start without the `user` and `admin` roles in place

---

## 📏 Code Style Rules
- Use `async/await` everywhere — no `.then().catch()` chains
- Named exports only — no default exports except `app.ts` and `server.ts`
- Every function must have explicit TypeScript return types
- Use `interface` for object shapes, `type` for unions
- No `any` — use `unknown` and type guards
- Keep files under 150 lines
- Use `const` over `let` wherever possible
