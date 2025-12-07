# Fairy Notes

A magical mobile-first planner app with ten main features: daily affirmations, bullet journal weekly spread (with daily task columns, habit tracker grid, and notes), journal entries with mood/sleep tracking, calendar events, self-help tips, floating lantern wishes, spinning wheel for self-care, animated garden growth tracker, period tracker, and food journal. Each section features a unique fairy character with customizable visual effects. The app uses a fairy-themed aesthetic with pastel color schemes (teal for affirmations, purple for weekly spread, pink for journal, cyan for calendar, yellow for tips, amber for wishes and food, rose pink for period tracker). Design is optimized for 390px width with compact layout.

# User Preferences

Preferred communication style: Simple, everyday language.
Black font color across all pages for better contrast.
Custom fairy images with transparent backgrounds.
Mobile-first design with 720px minimum height.
Navigation order: Calendar, Tasks, Journal, Affirm, Wishes, Tips.
Lighter gradient colors at the top of each page (20% lighter).

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript running on Vite as the build tool and dev server.

**Routing**: Uses Wouter for client-side routing. Eleven main routes:
- `/` - Calendar events page (home, cyan theme)
- `/tasks` - Bullet journal weekly spread (purple theme) with daily task columns, habit tracker grid, and notes
- `/journal` - Journal entries page with mood/sleep tracking (pink theme)
- `/affirmations` - Daily affirmations (teal theme)
- `/tips` - Self-help tips page (yellow theme)
- `/lantern` - Floating lantern wishes page (amber theme)
- `/wheel` - Spinning wheel for self-care tips
- `/period` - Period tracker page (rose pink theme)
- `/food` - Food journal for meal tracking (amber theme)
- `/rest` - Rest & Recharge with sleep quality, energy check-in, nap tracker
- `/profile` - User profile with Replit Auth, color theme selector, account management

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

**Design Pattern**: Mobile-first responsive design with a phone frame aesthetic. Bottom navigation menu for switching between all six pages (Calendar, Tasks, Journal, Affirm, Wishes, Tips).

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
- `sessions` table: Session storage for Replit Auth (sid, sess jsonb, expire)
- `users` table: User profile for Replit Auth (id, email, firstName, lastName, profileImageUrl, createdAt, updatedAt)
- `tasks` table: Task management with fields for text, priority (low/medium/high enum), and completion status
- `journalEntries` table: Journal entries with title, content, and mood
- `calendarEvents` table: Calendar events with title, date, time, and color
- `tips` table: Self-help tips with category and tip text
- `fairyCustomizations` table: Per-page fairy customization settings (glowColor, dressColor, wingColor, wingStyle)
- `moodEntries` table: Daily mood tracking with date (unique), mood (emoji-based enum), and optional note
- `wishes` table: Floating lantern wishes with text and createdAt timestamp
- `habits` table: Habit tracking with habitId (unique), name, level (0-3), and count
- `periodEntries` table: Period tracking with date (unique) and flowType (period/light/heavy enum)
- `habitCompletions` table: Daily habit completion tracking with habitName and date
- `weeklyTasks` table: Tasks for weekly spread with text, date, and completion status
- `notes` table: Weekly notes with text, done status, and weekStart (for week-scoping)
- `foodEntries` table: Food journal entries with date, mealType (breakfast/lunch/dinner/snack), foodName, calories, and notes

**Migration Strategy**: Schema defined in `shared/schema.ts` with migrations stored in `/migrations` directory. Uses `drizzle-kit push` for schema synchronization.

## Fairy Customization Feature

Each page features a fairy character with customizable visual effects. Users can tap the palette icon to open the customizer with 4 color choices per category:
- **Glow Color**: Controls the blur background effect behind the fairy
- **Aura Color**: Applied as an animated ring effect around the fairy (formerly "Dress Color")
- **Halo Color**: Controls the sparkle effect colors around the fairy (formerly "Wing Color")

Star animation dots are uniform size (6px) across all pages. The preview shows all three color effects together with animations.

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