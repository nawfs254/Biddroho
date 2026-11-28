# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BIDDROHO is the official digital platform for a heavy rock band, featuring:
- Content management for music, events, news, press
- Admin dashboard for managing all content
- Custom JWT-based RBAC authentication with secure cookies
- MongoDB database with Mongoose ODM

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose
- **Auth:** Custom JWT (jose) with bcryptjs for passwords
- **Validation:** Zod
- **Animations:** Framer Motion
- **Styling:** Vanilla CSS (custom design system)

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run test         # Run full-site audit script
npm run test:concurrent  # Test concurrent booking
npm run audit        # Run site audit
```

## Environment Variables

Required in `.env.local`:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens

## Architecture

### Directory Structure
- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - Reusable React components
- `src/lib/` - Utilities (auth, db, validation, permissions)
- `src/scripts/` - Utility scripts (seed data, audits)

### Key Patterns

**API Routes:** RESTful routes in `src/app/api/` with admin/prefix for protected endpoints

**Authentication:** JWT tokens stored in secure HTTP-only cookies. Use `src/lib/auth/jwt.ts` for token creation/verification and `src/lib/auth/password.ts` for hashing.

**Database:** MongoDB via Mongoose. Connection managed in `src/lib/mongodb.ts`. Use `src/lib/db/query.ts` for common queries.

**RBAC:** Role-based access in `src/lib/permissions/` with definitions in `src/lib/permissions/definitions.ts`

**Validation:** Zod schemas in `src/lib/validation/schemas.ts`

### Admin Routes

Protected routes under `/admin` require authentication. The admin dashboard manages:
- Music (tracks, albums, releases)
- Events
- News
- Media (photos, videos, gallery)
- Press & media kit
- Users, roles, contacts
- Bookings and reports

### Public Routes

Public-facing pages:
- `/` - Home
- `/music` - Music catalog
- `/events` - Events listing
- `/news` - News articles
- `/media` - Media gallery
- `/band` - Band information
- `/contact` - Contact form