# Roles Service — Specifications

## 1. Overview

The Roles Service is the single source of truth for role definitions in the system. It owns the list of valid roles and their metadata. Other services (primarily the User Service) query it to validate role names before assigning them to users. It is a lightweight, focused service with a small but important surface area.

---

## 2. Responsibilities

- Store and manage the definitions of all valid roles (`user`, `admin`)
- Expose endpoints for listing all roles and fetching a role by name
- Seed default roles on startup if they don't already exist
- Expose an admin-protected endpoint for creating new roles in the future
- Respond to validation queries from the User Service

---

## 3. Tech Stack

| Concern              | Choice                        |
|----------------------|-------------------------------|
| Runtime              | Node.js                       |
| Language             | TypeScript                    |
| Framework            | Express.js                    |
| Database             | MongoDB (own isolated DB)     |
| ODM                  | Mongoose                      |
| Authentication       | JWT verification (jsonwebtoken)|
| API Documentation    | Swagger (swagger-ui-express)  |
| Containerization     | Docker                        |

> The Roles Service does **not** connect to RabbitMQ — it is a passive service that only responds to REST queries. No async events are published or consumed here.

---

## 4. Environment Variables

```env
PORT=3003
MONGODB_URI=mongodb://localhost:27017/roles-service
JWT_ACCESS_SECRET=<same secret as Auth Service>
```

---

## 5. Database — MongoDB Collections

### `roles`

| Field         | Type     | Description                                      |
|---------------|----------|--------------------------------------------------|
| `_id`         | ObjectId | Primary key                                      |
| `name`        | String   | Unique role identifier e.g. `"user"`, `"admin"`  |
| `description` | String   | Human-readable description of the role           |
| `createdAt`   | Date     | Auto-managed                                     |
| `updatedAt`   | Date     | Auto-managed                                     |

### Seeded Data (on startup)

```json
[
  {
    "name": "user",
    "description": "Standard authenticated user with access to their own profile."
  },
  {
    "name": "admin",
    "description": "Administrator with full access to user management endpoints."
  }
]
```

Seeding is idempotent — roles are only inserted if they do not already exist (`upsert` on `name`).

---

## 6. API Endpoints

### Base URL: `/api/roles`

---

### GET `/`

**Description:** Returns a list of all defined roles.

**Auth:** Bearer JWT required (any authenticated user).

**Success Response — 200:**
```json
[
  {
    "id": "<roleId>",
    "name": "user",
    "description": "Standard authenticated user with access to their own profile.",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  {
    "id": "<roleId>",
    "name": "admin",
    "description": "Administrator with full access to user management endpoints.",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

**Error Responses:**
- `401` — Missing or invalid token

---

### GET `/:name`

**Description:** Fetches a single role by its name. This is the primary endpoint called by the User Service to validate a role before assigning it.

**Auth:** Bearer JWT required (any authenticated user). Also accepts the `x-internal-secret` header for internal service calls (so User Service can call it without a user JWT).

**URL Parameter:**

| Param  | Type   | Description              |
|--------|--------|--------------------------|
| `name` | string | The role name (e.g. `admin`) |

**Success Response — 200:**
```json
{
  "id": "<roleId>",
  "name": "admin",
  "description": "Administrator with full access to user management endpoints.",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `401` — Missing or invalid token / secret
- `404` — Role not found

---

### POST `/` *(Admin only)*

**Description:** Creates a new role. Provided for extensibility — not required for the two seeded roles, but allows admins to add new roles in the future.

**Auth:** Bearer JWT required. Role must be `admin`.

**Request Body:**
```json
{
  "name": "moderator",
  "description": "Can moderate content but cannot manage users."
}
```

**Success Response — 201:**
```json
{
  "id": "<roleId>",
  "name": "moderator",
  "description": "Can moderate content but cannot manage users.",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `400` — Missing or invalid fields
- `401` — Missing or invalid token
- `403` — Not admin
- `409` — Role with this name already exists

---

## 7. Middleware

### `authenticate`
Verifies the Bearer JWT access token. Decodes and attaches `req.user = { userId, email, role }`.

### `requireRole(role: string)`
Checks that `req.user.role` matches the required role. Returns `403` if not.

### `allowInternalOrAuthenticated`
Used on `GET /:name` — accepts either a valid JWT **or** a valid `x-internal-secret` header. This allows the User Service to validate a role name without impersonating a user.

---

## 8. Service-to-Service Communication

The Roles Service is purely passive — it does not call any other service.

### Incoming REST Calls (from User Service)

| Caller        | Endpoint Called         | Purpose                               |
|---------------|-------------------------|---------------------------------------|
| User Service  | `GET /api/roles/:name`  | Validate role before assigning to user|

The call from User Service uses the `x-internal-secret` header.

---

## 9. Validation Rules

| Field         | Rule                                              |
|---------------|---------------------------------------------------|
| `name`        | Required, lowercase letters only, min 2 chars     |
| `description` | Required, non-empty string                        |

---

## 10. Startup Behavior

On service startup:
1. Connect to MongoDB
2. Run role seeder — insert `user` and `admin` roles if not already present
3. Start Express server

---

## 11. Swagger Documentation

Swagger UI is served at: `GET /api/roles/docs`

All endpoints are documented with:
- Auth requirements
- Request/response schemas
- All possible HTTP status codes
- Note on internal access via `x-internal-secret` for `GET /:name`

---

## 12. Docker

```dockerfile
# Exposed port
EXPOSE 3003
```

Included in the root `docker-compose.yml` with:
- Its own MongoDB container (or shared MongoDB with separate DB name)
- Environment variables injected
- No RabbitMQ dependency

---

## 13. Project Structure

```
roles-service/
├── src/
│   ├── config/          # DB connection, env validation
│   ├── controllers/     # rolesController
│   ├── middlewares/     # authenticate, requireRole, allowInternalOrAuthenticated, errorHandler
│   ├── models/          # Mongoose schema — Role
│   ├── routes/          # roles routes
│   ├── seeders/         # seedRoles — runs on startup
│   ├── services/        # RolesService (business logic)
│   └── app.ts           # Express app setup + Swagger
├── Dockerfile
├── .env.example
├── README.md
└── package.json
```
