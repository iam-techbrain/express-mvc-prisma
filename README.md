# express-mvc-prisma

Reusable backend starter template (Laravel-style ready-to-use base) with **JWT Authentication**, **Levels**, and **Users** management.

## Database Tables (2 Tables)
1. **`Level`** — Access levels / roles (`id`, `name`, `description`, `isActive`, `createdAt`, `updatedAt`)
2. **`User`** — Accounts & login credentials (`id`, `name`, `email`, `passwordHash`, `levelId`, `isActive`, `createdAt`, `updatedAt`)

## Quick Start (npm CLI)

Scaffold a new backend project using [`create-express-mvc-prisma`](https://www.npmjs.com/package/create-express-mvc-prisma) via `npx` or global `npm`:

```bash
# Recommended (prompts for project directory & installs dependencies automatically)
npx create-express-mvc-prisma
# or pass a folder name directly:
npx create-express-mvc-prisma my-app
# or using npm create:
npm create express-mvc-prisma my-app

cd my-app
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

The CLI automatically copies the template, creates `.env` from `.env.example`, updates `package.json` with your project name, and runs `npm install`.

## Default Seeded Accounts (Password: `Password@123`)
- **Admin**: `admin@example.com` (Level: `ADMIN`)
- **Manager**: `manager@example.com` (Level: `MANAGER`)
- **User**: `user@example.com` (Level: `USER`)

## Project Structure

```text
express-mvc-prisma/
├── src/
│   ├── app.ts                  # Express app, Helmet, CORS, rate-limit, /health, error handler
│   ├── server.ts               # Server entrypoint
│   ├── config/
│   │   ├── env.ts              # Environment variables loader
│   │   └── prisma.ts           # Prisma client instance
│   ├── models/
│   │   └── index.ts            # Prisma models & DB client exports (LevelModel, UserModel)
│   ├── validators/             # Zod request validation schemas
│   │   ├── level.schema.ts
│   │   └── user.schema.ts
│   ├── services/               # Business logic & database queries
│   │   ├── auth.service.ts
│   │   ├── level.service.ts
│   │   └── user.service.ts
│   ├── controllers/            # HTTP request/response handlers
│   │   ├── auth.controller.ts
│   │   ├── level.controller.ts
│   │   └── user.controller.ts
│   ├── routes/                 # Express route definitions (/api/v1/...)
│   │   ├── auth.routes.ts
│   │   ├── level.routes.ts
│   │   └── user.routes.ts
│   ├── middlewares/            # Auth (authenticate, authorize), validate, rateLimit, errorHandler
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   ├── rateLimit.ts
│   │   └── validate.ts
│   ├── types/
│   │   └── constants.ts        # Shared constants & default levels
│   └── utils/
│       └── errors.ts           # Custom AppError classes
├── prisma/
│   ├── schema.prisma           # Prisma ORM schema (Level & User models)
│   └── seed.ts                 # Default ADMIN, MANAGER, USER seed script
├── bin/
│   └── cli.js                  # npm CLI scaffolder (create-express-mvc-prisma)
├── tests/
│   └── api.test.ts             # Vitest + Supertest integration tests
├── .env.example
├── .gitignore
├── package.json                # Dependencies, npm metadata & CLI bin
├── tsconfig.json
├── LICENSE                     # MIT © 2026 Afzal Alam
└── README.md
```

## API Endpoints (`/api/v1`)
- `GET /health` — Health check
- `GET /api-docs` — Interactive Swagger UI documentation (`/api-docs.json` for OpenAPI JSON)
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

## For Developers (Publishing to npm)

```bash
npm login
npm version patch
npm publish
```

## License

MIT © 2026 Afzal Alam
