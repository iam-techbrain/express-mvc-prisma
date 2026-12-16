# express-mvc-prisma

Reusable backend starter template (Laravel-style ready-to-use base) with **JWT Authentication**, **Levels**, and **Users** management.

## Database Tables (2 Tables)
1. **`Level`** — Access levels / roles (`id`, `name`, `description`, `isActive`, `createdAt`, `updatedAt`)
2. **`User`** — Accounts & login credentials (`id`, `name`, `email`, `passwordHash`, `levelId`, `isActive`, `createdAt`, `updatedAt`)

## Quick Start
```bash
# Scaffold a new project (after publishing to npm, or via GitHub)
npx create-express-mvc-prisma my-app
cd my-app

npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

## Default Seeded Accounts (Password: `Password@123`)
- **Admin**: `admin@example.com` (Level: `ADMIN`)
- **Manager**: `manager@example.com` (Level: `MANAGER`)
- **User**: `user@example.com` (Level: `USER`)

## Project Structure (`src/`)
- `src/models/` — Prisma models & database client (`LevelModel`, `UserModel`)
- `src/services/` — Business logic & database queries
- `src/controllers/` — HTTP request/response handlers
- `src/routes/` — Express route definitions
- `src/validators/` — Zod request validation schemas
- `src/middlewares/` — JWT `authenticate`, `authorize(...levels)`, `validate`, `errorHandler`

## API Endpoints (`/api/v1`)
- `GET /health` — Health check
- **Auth**
  - `POST /api/v1/auth/register` — Register user (auto-assigns `USER` level)
  - `POST /api/v1/auth/login` — Login with email & password
  - `GET /api/v1/auth/me` — Get current logged-in user profile
  - `PATCH /api/v1/auth/change-password` — Change current user password
- **Levels**
  - `GET /api/v1/levels` — List all levels (with user count)
  - `GET /api/v1/levels/:id` — Get level by ID
  - `POST /api/v1/levels` — Create level (`ADMIN`)
  - `PUT/PATCH /api/v1/levels/:id` — Update level (`ADMIN`)
  - `DELETE /api/v1/levels/:id` — Delete level (`ADMIN`)
- **Users**
  - `GET /api/v1/users` — List users (`ADMIN`, `MANAGER`)
  - `GET /api/v1/users/:id` — Get user by ID (`ADMIN`, `MANAGER`)
  - `POST /api/v1/users` — Create user (`ADMIN`)
  - `PUT/PATCH /api/v1/users/:id` — Update user (`ADMIN`)
  - `PATCH /api/v1/users/:id/assign-level` — Assign or unassign level to user (`ADMIN`)
  - `DELETE /api/v1/users/:id` — Delete user (`ADMIN`)

## Author
**Afzal Alam**

## License
MIT © [Afzal Alam](LICENSE)
