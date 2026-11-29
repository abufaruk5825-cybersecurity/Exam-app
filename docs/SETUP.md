# 🛠️ Local Development Setup Guide

## Prerequisites

| Tool | Minimum Version | Download |
|---|---|---|
| Node.js | 18.x | https://nodejs.org |
| npm | 9.x | (included with Node.js) |
| PostgreSQL | 15.x | https://postgresql.org |
| Git | Latest | https://git-scm.com |

---

## Step-by-Step Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd online-exam-system
```

### 2. Install all dependencies

```bash
npm install
```
This installs packages for backend, frontend, and shared in one command (npm workspaces).

### 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and fill in:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/online_exam_db"
JWT_SECRET="any-long-random-string-at-least-32-chars"
JWT_REFRESH_SECRET="another-long-random-string-different-from-above"
SESSION_SECRET="yet-another-long-random-string"
```

### 4. Create the PostgreSQL database

```bash
# Option A — using psql CLI
psql -U postgres -c "CREATE DATABASE online_exam_db;"

# Option B — using pgAdmin GUI
# Right-click Databases → Create → Database → Name: online_exam_db
```

### 5. Run database migrations

```bash
npm run db:migrate
# When prompted for a migration name, type: initial_setup
```

### 6. Seed the database with test data

```bash
npm run db:seed
```

### 7. Start development

```bash
npm run dev
```

This starts both servers simultaneously:
- **Frontend** → http://localhost:5173
- **Backend API** → http://localhost:5000
- **Health check** → http://localhost:5000/health

---

## Test Login Credentials

| Role | Email | Password |
|---|---|---|
| Super Admin | superadmin@oems.com | SuperAdmin@123 |
| Admin | admin@oems.com | Admin@123 |
| Instructor | instructor@oems.com | Instructor@123 |
| Student | student@oems.com | Student@123 |

---

## Useful Developer Commands

```bash
npm run db:studio        # Visual database browser (Prisma Studio)
npm run db:reset         # Wipe & re-seed database (dev only — DESTRUCTIVE)
npm run type-check       # Check TypeScript without compiling
npm run lint             # Auto-fix ESLint issues
```

---

## Where the Database Lives

```
backend/
└── prisma/
    ├── schema.prisma     ← Edit models here
    ├── migrations/       ← Auto-generated, do NOT edit manually
    └── seed/
        ├── index.ts      ← Runs all seeds in order
        ├── 01-roles-and-admin.seed.ts
        ├── 02-institution.seed.ts
        ├── 03-courses.seed.ts
        └── 04-question-bank.seed.ts
```

**To add a new model:**
1. Edit `backend/prisma/schema.prisma`
2. Run `npm run db:migrate` → give it a descriptive name
3. Run `npm run db:generate` to update the Prisma client

---

## Common Errors & Fixes

| Error | Fix |
|---|---|
| `Can't reach database server` | Check PostgreSQL is running. Verify DATABASE_URL in `.env` |
| `Environment variable not found: DATABASE_URL` | Make sure `backend/.env` exists (not just `.env.example`) |
| `Prisma Client is not generated` | Run `npm run db:generate` |
| `Port 5000 already in use` | Kill the process: `npx kill-port 5000` |
| `Port 5173 already in use` | Kill the process: `npx kill-port 5173` |
| `JWT_SECRET must be at least 16 characters` | Your secret in `.env` is too short — use a longer string |
