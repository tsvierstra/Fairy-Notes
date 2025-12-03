# Overview

This is a daily affirmations and task management web application built with a modern full-stack architecture. The app provides users with random affirmations for mindfulness and a task manager with priority levels. It features a mobile-first design with a teal/purple gradient aesthetic and fairy-themed imagery.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript running on Vite as the build tool and dev server.

**Routing**: Uses Wouter for client-side routing. Two main routes:
- `/` - Home page with affirmations
- `/tasks` - Task management page

**UI Component Library**: Shadcn UI with Radix UI primitives. Components follow the "new-york" style variant with neutral base colors and extensive use of Tailwind CSS with custom CSS variables for theming.

**State Management**: 
- TanStack React Query (v5) for server state management and API data fetching
- Local component state with React hooks for UI state

**Styling Approach**:
- Tailwind CSS v4 (using `@import "tailwindcss"` syntax)
- Custom CSS variables for theming in `:root`
- Teal-based color palette (#0fa5b8 as primary)
- Custom fonts: 'Outfit' for sans-serif, 'Caveat' for handwriting effects
- Framer Motion for animations and transitions

**Design Pattern**: Mobile-first responsive design with a phone frame aesthetic. Bottom navigation menu for switching between Affirmations and Tasks pages.

## Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful API with the following endpoints:
- `GET /api/tasks` - Fetch all tasks
- `POST /api/tasks` - Create new task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (implemented in storage layer)

**Storage Layer**: Abstract storage interface (`IStorage`) with database implementation using Drizzle ORM. This allows for potential future storage backend changes.

**Build Strategy**: esbuild for server bundling with selective dependency bundling (allowlist approach) to optimize cold start times by reducing file I/O syscalls.

**Development Mode**: Vite middleware integration for HMR during development, serving the built static files in production.

## Data Storage

**ORM**: Drizzle ORM with PostgreSQL dialect.

**Database**: Neon serverless PostgreSQL (WebSocket-based connection via `@neondatabase/serverless`).

**Schema Design**:
- `users` table: Basic user authentication structure (id, username, password)
- `tasks` table: Task management with fields for text, priority (low/medium/high enum), and completion status

**Migration Strategy**: Schema defined in `shared/schema.ts` with migrations stored in `/migrations` directory. Uses `drizzle-kit push` for schema synchronization.

## External Dependencies

**Database Service**: Neon serverless PostgreSQL accessed via DATABASE_URL environment variable. Uses WebSocket connections with the `ws` library.

**UI Component Libraries**: 
- Radix UI primitives for accessible components
- Shadcn UI component system
- Lucide React for icons

**Development Tools** (Replit-specific):
- `@replit/vite-plugin-runtime-error-modal` - Runtime error overlay
- `@replit/vite-plugin-cartographer` - Dev tooling
- `@replit/vite-plugin-dev-banner` - Dev environment banner

**Validation**: Zod for schema validation with `drizzle-zod` for generating validation schemas from Drizzle table definitions.

**Animation**: Framer Motion for UI transitions and animations.

**Date Utilities**: date-fns for date manipulation.

**Build Optimization**: Custom meta images Vite plugin to update OpenGraph images with correct Replit deployment URLs.