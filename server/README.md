# DigitalLibrary API

Node.js, Express, TypeScript, Prisma, and PostgreSQL backend.

## Setup

1. Copy `.env.example` to `.env` and set a private `JWT_SECRET` of at least 32 characters.
2. Install dependencies with `npm install`.
3. Run `npx prisma migrate dev --name init` and `npx prisma db seed`.
4. Start the API with `npm run dev`. The default port is `3000`.

The seed creates an administrator account: `demo@digitallibrary.local` / `DemoLibrary123!`. Change these credentials before using a deployed environment.

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/categories`, `GET /api/categories/:id`; administrator-only `POST`, `PUT`, and `DELETE`
- `GET /api/books`, `GET /api/books/:id`; administrator-only `POST`, `PUT`, and `DELETE`
- Authenticated `GET /api/borrow-records`, `GET /api/borrow-records/:id`, `POST /api/borrow-records`, and `POST /api/borrow-records/:id/return`; administrator-only `PUT` and `DELETE`

Send protected requests with `Authorization: Bearer <token>`. Borrow records are scoped to the signed-in user except for administrators. Borrowing and returning update available inventory transactionally.
