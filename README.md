# Roles Service

Standalone Express + TypeScript microservice for managing role definitions. It serves as the single source of truth for valid roles in the system.

## 🚀 Features

- **Centralized Role Store**: Manage role metadata in a single place.
- **Auto-Seeding**: Seeds required roles (`user`, `admin`) automatically on startup.
- **REST API**: Simple endpoints for listing and fetching roles.
- **Dual Authentication**: Supports JWT Bearer tokens and `x-internal-secret` for service-to-service validation.
- **Swagger Docs**: Interactive API documentation.

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Service port | `3003` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/roles-service` |
| `JWT_ACCESS_SECRET` | Secret for verifying access tokens | **Required** |
| `INTERNAL_SECRET` | Secret for service-to-service calls | **Required** |

## 🛠️ Getting Started

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   Create a `.env` file based on `.env.example`.

3. **Run in development mode**:
   ```bash
   npm run dev
   ```

### Using Docker

The service is configured for multi-stage Docker builds.

```bash
docker build -t roles-service .
docker run -p 3003:3003 roles-service
```

## 📖 API Endpoints

- `GET /api/roles/docs` - Swagger API Documentation
- `GET /api/roles/` - List all roles (Any user)
- `GET /api/roles/:name` - Fetch role by name (Any user or Internal)
- `POST /api/roles/` - Create new role (Admin only)

## 🔐 Design Decisions

- **Idempotent Seeding**: The service uses `$setOnInsert` to ensure default roles are created exactly once without overwriting customizations.
- **Internal Bypass**: The `allowInternalOrAuthenticated` middleware allows the User Service to validate roles using a shared secret, avoiding the need for a user session during background tasks.
- **Route Ordering**: Static and Swagger routes are mounted before dynamic parameter routes to prevent path conflicts.
