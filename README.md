# Job Tracker

A production-ready full-stack web application for tracking job applications. Built with Next.js 16, Prisma 7, NextAuth, and PostgreSQL.

## Features

- Email/password authentication
- Full CRUD for job applications
- Table view and Kanban board view
- Filter by status (Saved, Applied, Interview, Offer, Rejected)
- Search by company or job title
- Dashboard with summary stats
- Activity log tracking all status changes
- Export applications to CSV
- Fully responsive (mobile, tablet, desktop)

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL
- **ORM**: Prisma 7
- **Auth**: NextAuth v4
- **Animations**: Framer Motion

## Prerequisites

- Node.js 18+
- PostgreSQL running locally (or a hosted instance)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/jobtracker?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-secret-with-openssl-rand-base64-32"
```

Generate a strong secret:

```bash
openssl rand -base64 32
```

### 3. Set up the database

Create the database and run migrations:

```bash
# Push the schema to your database
npm run db:push

# Or use migrations (recommended for production)
npm run db:migrate
```

### 4. Seed demo data (optional)

```bash
npm run db:seed
```

This creates a demo account:
- Email: `demo@jobtracker.app`
- Password: `password123`

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:push` | Push schema changes to database |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |
| `npm run db:generate` | Regenerate Prisma client |

## Project Structure

```
src/
  app/                    # Next.js App Router pages
    api/                  # API routes (auth, export)
    dashboard/            # Dashboard page
    applications/         # Applications list + Kanban
    activity/             # Activity log
    login/                # Sign in page
    register/             # Sign up page
  actions/                # Server Actions
    applications.ts       # CRUD for job applications
    auth.ts               # Registration
    activity.ts           # Activity log queries
  components/
    ui/                   # Reusable UI components
    layout/               # Sidebar, MobileNav
    applications/         # Table, Kanban, Form
    dashboard/            # Stats cards
  lib/
    auth.ts               # NextAuth config
    db.ts                 # Prisma client singleton
    utils.ts              # Helpers, status config
  types/                  # TypeScript types
prisma/
  schema.prisma           # Database schema
  seed.ts                 # Demo data seeder
prisma.config.ts          # Prisma 7 config (datasource)
```

## Application Statuses

| Status | Description |
|---|---|
| Saved | Bookmarked for later |
| Applied | Application submitted |
| Interview | In interview process |
| Offer | Received an offer |
| Rejected | Application declined |
