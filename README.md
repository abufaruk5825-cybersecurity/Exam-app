# 🎓 Online Examination Management System (OEMS)

A full-stack online examination platform built with **React**, **Node.js/Express**, **PostgreSQL**, and **Prisma ORM**.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + TypeScript + Vite + Tailwind CSS |
| **Backend** | Node.js + Express + TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **Auth** | JWT + Refresh Tokens |
| **Validation** | Zod |
| **Testing** | Jest + Supertest |

## 👥 User Roles

| Role | Access |
|---|---|
| **Super Admin** | Full platform control, manage institutions |
| **Admin** | Institution-level: users, courses, exams |
| **Instructor** | Create exams, question bank, grade results |
| **Student** | Take exams, view results |

## 📁 Project Structure

```
Exam-app/
│
├── backend/                       ← Express API Server (Node.js + TypeScript)
│   ├── prisma/                    ← Database Schema, Migrations & Seeds
│   │   ├── schema.prisma          ← Prisma data models, enums & relations
│   │   ├── migrations/            ← PostgreSQL migration history
│   │   └── seed/                  ← Seed scripts (roles, admins, courses, questions)
│   │       ├── 01-roles-and-admin.seed.ts
│   │       ├── 02-institution.seed.ts
│   │       ├── 03-courses.seed.ts
│   │       ├── 04-question-bank.seed.ts
│   │       └── index.ts           ← Master seed runner
│   └── src/
│       ├── main.ts                ← Server entry point (starts Express on port 5000)
│       ├── app.ts                 ← Express app setup (middleware, CORS, routes)
│       ├── common/                ← Global enums, constants, helpers, logger, permissions
│       ├── config/                ← Database (Prisma), env, session, email configs
│       ├── middleware/            ← Auth (JWT), RBAC role guards, rate limiters, validation
│       ├── modules/               ← Domain feature modules
│       │   ├── analytics/         ← Dashboard & institutional analytics
│       │   ├── auth/              ← Login, registration, token refresh
│       │   ├── courses/           ← Courses & departments controllers & services
│       │   ├── exam-sessions/     ← Live exam timers, proctoring & anti-cheat
│       │   ├── examinations/      ← Exam scheduling, publishing & configurations
│       │   ├── grading/           ← Automated MCQ & rubric grading
│       │   ├── institutions/      ← Multi-tenant institution management
│       │   ├── notifications/     ← Announcements & notification engine
│       │   ├── questions/         ← Question bank management & taxonomy
│       │   ├── results/           ← Student results & institutional score reports
│       │   ├── security/          ← RBAC service, dynamic permissions & audit logs
│       │   └── users/             ← User lifecycle & profile management
│       └── types/                 ← Express and TypeScript ambient definitions
│
├── frontend/                      ← React Client (React 18 + Vite + Tailwind CSS)
│   ├── public/                    ← Static assets & official branding (OEMS-Exact-Logo.svg)
│   └── src/
│       ├── main.tsx               ← Frontend application mount
│       ├── App.tsx                ← App root component with providers
│       ├── routes/                ← AppRoutes & ProtectedRoute role access guards
│       ├── components/            ← Common & layout components
│       │   ├── common/            ← Reusable UI atoms (Button, Modal, DataTable, Logo)
│       │   ├── layout/            ← AdminLayout, StudentLayout, Navbar, Sidebar
│       │   └── ui/                ← Feedback states, badges & table wrappers
│       ├── contexts/              ← React Contexts (AuthContext, ExamContext, ThemeContext)
│       ├── hooks/                 ← Custom hooks (useAuth, useExamTimer, useAntiCheat)
│       ├── services/              ← Axios API client & backend service adapters
│       ├── types/                 ← TypeScript models for API, courses, exams, users
│       ├── assets/                ← Stylesheets & Tailwind globals
│       └── pages/                 ← Specialized portal pages per role
│           ├── public/            ← Public Landing Page (Home), Login, Register
│           ├── super-admin/       ← Super Admin governance (Institutions, Roles, Settings, Audit)
│           ├── admin/             ← Campus Admin management (Departments, Courses, Exams, Reports)
│           ├── instructor/        ← Instructor assessment suite (Questions, Grading, Submissions)
│           └── student/           ← Student portal (Available Exams, Instructions, Take Exam, Results)
│
└── docs/                          ← System documentation
    ├── SETUP.md                   ← Step-by-step setup guide
    ├── SECURITY.md                ← Security, RBAC & anti-cheat documentation
    ├── API.md                     ← REST API endpoint reference
    └── DEPLOYMENT.md              ← Production deployment guidelines
```

## 🛠️ Local Setup

### Prerequisites
- **Node.js**: v18+ or v20+
- **npm**: v9+
- **PostgreSQL**: v14+ (running locally on port 5432 or accessible remotely)

### Step-by-Step Installation

```bash
# 1. Clone repository & navigate to project root
git clone <repo-url>
cd Exam-app

# 2. Install dependencies for all workspaces (root, backend, frontend)
npm install

# 3. Configure backend environment
cp backend/.env.example backend/.env
# Edit backend/.env and configure your PostgreSQL database URL and JWT secrets:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/online_exam_db?schema=public"
# JWT_SECRET="your-super-secret-jwt-key"
# JWT_REFRESH_SECRET="your-super-secret-refresh-key"

# 4. Initialize Database (Prisma Migrations & Client Generation)
npm run db:migrate
npm run db:generate

# 5. Seed Initial Database Records (Roles, Institutions, Admin, Sample Exams & Questions)
npm run db:seed

# 6. Start Development Servers (both backend and frontend concurrently)
npm run dev
```

### Accessing the Portals
- **Frontend Web Portal**: [http://localhost:5173](http://localhost:5173)
- **Backend API Server**: [http://localhost:5000](http://localhost:5000)
- **API Health Check**: [http://localhost:5000/health](http://localhost:5000/health)

## 🔑 Test Credentials (after seed)

| Role | Email | Password | Access Scope |
|---|---|---|---|
| **Super Admin** | `superadmin@oems.com` | `SuperAdmin@123` | Global platform governance, institutions, roles, audit logs |
| **Admin** | `admin@oems.com` | `Admin@123` | Campus faculty, courses, departments, instructor accounts |
| **Instructor** | `instructor@oems.com` | `Instructor@123` | Question authoring, exam creation, submissions evaluation |
| **Student** | `student@oems.com` | `Student@123` | Course tests, secure proctored exams, score history |

## 📋 All Available Commands

All commands can be run from the root directory using npm workspaces:

```bash
# ── Development ───────────────────────────────────────────
npm run dev              # Start both backend (port 5000) and frontend (port 5173) concurrently
npm run dev:backend      # Start backend API with nodemon & ts-node auto-reload
npm run dev:frontend     # Start frontend with Vite hot-module replacement (HMR)

# ── Database & Prisma ─────────────────────────────────────
npm run db:migrate       # Apply pending migrations or create new migrations in development
npm run db:deploy        # Deploy migrations to production database without creating new ones
npm run db:generate      # Regenerate Prisma Client TypeScript types from schema.prisma
npm run db:seed          # Seed initial platform roles, institutions, sample exams & users
npm run db:reset         # Reset database (drops all tables, re-runs migrations, seeds database)
npm run db:studio        # Launch Prisma Studio browser GUI for visual database management
npm run db:format        # Format Prisma schema file (prisma/schema.prisma)
npm run db:validate      # Validate Prisma schema syntax and model integrity

# ── Production Build ──────────────────────────────────────
npm run build            # Build both backend (dist/) and frontend (dist/) for production
npm run build:backend    # Compile backend TypeScript into production JavaScript
npm run build:frontend   # Type-check and compile frontend bundle with Vite

# ── Code Quality & Type Checking ──────────────────────────
npm run lint             # Run ESLint across all workspaces (backend + frontend)
npm run type-check       # Perform complete TypeScript type checking across both workspaces

# ── Testing ───────────────────────────────────────────────
npm run test             # Run test suites across all workspaces
npm run test:backend     # Run backend Jest unit and RBAC permission tests
npm run test:coverage    # Generate test coverage reports
```

## 📖 Documentation

- [Setup Guide](docs/SETUP.md)
- [Security Policy & RBAC](docs/SECURITY.md)
- [REST API Reference](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
