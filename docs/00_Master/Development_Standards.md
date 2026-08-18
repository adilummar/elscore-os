# El Score OS Coding & Development Standards

This document establishes the official coding standards, architectural guidelines, testing practices, and engineering workflows for El Score OS. Every contributor, pull request, and automated refactoring cycle must adhere strictly to these principles.

---

## 1. Folder Structure

El Score OS uses a modular Next.js App Router structure inside `src/`.

```
src/
├── app/                  # App Router entry points (pages, layouts, route handlers)
│   ├── (auth)/           # Authentication route groups
│   ├── dashboard/        # Main Dashboard area (modules live under sub-folders)
│   │   ├── revenue/      # Revenue Engine module (Leads, Sales, Admissions, etc.)
│   │   └── academic/     # Academic OS module (Tutors, Classes, Attendance)
│   ├── login/            # Secure login page (no registration)
│   └── api/              # Secure API Route Handlers (only where necessary)
├── components/           # Component hierarchy
│   ├── ui/               # Base Reusable Component Library (Button, Modal, Input, etc.)
│   ├── layout/           # Shared layouts (AppShell, Sidebar, Topbar, Navigation)
│   ├── forms/            # Complex forms reusable across screens
│   ├── tables/           # Data tables and grids with sorting/filtering
│   └── charts/           # Visual charting widgets (Line, Bar, Donut charts)
├── hooks/                # Custom React hooks (useTheme, useLead, etc.)
├── repositories/         # Database / Repository abstraction layer
├── lib/                  # Core utility clients (Supabase server/client, class mergers)
├── types/                # Strict TypeScript declaration files
├── constants/            # Immutable system settings and lookup data
└── styles/               # Design token style systems
```

---

## 2. Naming Convention

Consistently apply the following conventions to keep the codebase clean and predictable:

*   **Components & Layouts**: PascalCase (e.g., `PaymentCard.tsx`, `LeadForm.tsx`, `SidebarNav.tsx`).
*   **Hooks**: camelCase prefixed with `use` (e.g., `useLead.ts`, `useTheme.ts`).
*   **Repository Files**: PascalCase ending with `Repository` (e.g., `LeadRepository.ts`, `PaymentRepository.ts`).
*   **Utility Files & Scripts**: camelCase (e.g., `client.ts`, `utils.ts`).
*   **Types & Interfaces**: PascalCase (e.g., `AuthUser`, `LeadDetailProps`).
*   **CSS Custom Properties**: kebab-case (e.g., `--color-accent`, `--radius-global`).
*   **Environment Variables**: UPPER_CASE (e.g., `NEXT_PUBLIC_SUPABASE_URL`).
*   **Database Tables**: snake_case singular (e.g., `lead`, `demo`, `admission`, `payment`).

---

## 3. Component Architecture

*   **Modularity**: Each component must do one thing well. If a component exceeds 250 lines, split it into smaller, atomic components.
*   **Prop-Driven Design**: Components must receive configuration via typed props rather than hardcoded settings.
*   **Style Isolation**: Never write ad-hoc style classes or absolute overrides. Rely strictly on the configured CSS design system variables and semantic Tailwind classes.
*   **Accessibility**: Return native semantic HTML (e.g., `<button>` for triggers, `<a>` for redirects, `<main>` for content).

---

## 4. Server vs. Client Component Rules

El Score OS leverages Next.js Server Components (RSC) to maximize speed and minimize client-side bundle size.

### Server Components (Default)
*   **Usage**: All pages, layouts, and data loaders are Server Components by default.
*   **Responsibilities**: Fetching data from Supabase, enforcing auth guards, handling metadata, reading request cookies/headers.
*   **Rule**: Never pass event handlers (`onClick`, `onChange`, `onMouseEnter`) or state hooks (`useState`, `useEffect`) directly into components rendered inside Server Components.

### Client Components (`'use client'`)
*   **Usage**: Only when client-side state, browser APIs, or interactivity (e.g., hover events, keyboard focus, animations) are required.
*   **Responsibilities**: Forms with interactive validation, modals/drawers transitions, tabs switching, notifications triggers.
*   **Isolation**: Keep Client Components as leaf nodes in the render tree. Extract them into modular helper components (e.g., `SidebarNav`, `LoginForm`) to prevent rendering the entire layout client-side.

---

## 5. Server Actions Rules

*   **Implementation**: All mutations, status updates, and form submissions must be processed via Server Actions (`'use server'`).
*   **Data Integrity**: Always validate raw inputs inside the Server Action using strict types or validation schemas (e.g., Zod) before committing them to the database.
*   **Error Boundaries**: Throw sanitized client-facing error strings from Server Actions. Catch system-level stack traces on the server.
*   **Revalidation**: Call `revalidatePath` or `revalidateTag` at the end of successful Server Actions to invalidate cache and refresh UI states automatically.

---

## 6. Database Access Rules

*   **Supabase Client**: All database access must flow through the custom Supabase SDK client wrappers.
    *   Client Component: `createBrowserSupabaseClient()`
    *   Server Component / Action: `createServerSupabaseClient()`
*   **Schema Safety**: Never perform raw SQL queries or bypass Row Level Security (RLS) keys unless executing an admin migration via the official Supabase console.
*   **Query Constraints**: Limit all select requests using query constraints and pagination. Never fetch entire tables without filters.
*   **Write Operations**: Never insert or alter data directly from Client Components; always delegate mutations to Server Actions.

---

## 7. Error Handling

*   **Form Mutations**: Catch validation and request errors inside the Server Action and return a standard payload (e.g., `{ success: false, error: "Custom message" }`) to the Client Component for toast rendering.
*   **Error States**: Every display page must utilize Next.js `error.tsx` error boundaries to render a human-friendly fallback screen instead of crashing.
*   **Safe Failures**: Ensure background service failures (like analytics or logs loading) fail silently and do not block primary page loading.

---

## 8. Logging Standards

*   **Client Logs**: Never leave `console.log` statements in client production files.
*   **Server Logs**: Log structured events for audit trails. Each log entry must contain:
    *   Timestamp
    *   Contextual module (e.g., `[RevenueEngine:Admission]`)
    *   User ID / Role (if authenticated)
    *   Severity level (`INFO`, `WARNING`, `ERROR`)
*   **Sensitive Data**: Never log passwords, tokens, auth keys, or private client identities.

---

## 9. State Management Rules

*   **Url as State**: Default to using search parameters (`?page=2`, `?search=query`, `?status=pending`) for tracking filter, search, and pagination settings. This allows direct bookmarking and link sharing.
*   **Local State**: Use `useState` only for transient, UI-specific values (e.g., `isDrawerOpen`, `activeTab`).
*   **Server Sync**: Leverage `useTransition` and Next.js router hooks (`router.refresh()`) to trigger server recalculations instead of storing duplicate database states client-side.

---

## 10. API / Repository Layer

*   **Location**: All raw query composition and database connections are encapsulated inside `src/repositories/`.
*   **Abstraction**: Pages and Server Actions must not access the Supabase client directly for custom queries; instead, they call methods on a repository class (e.g., `LeadRepository.getActiveLeads()`).
*   **Clean Separation**: The repository layer handles parsing, typing, and filtering database responses, returning normalized TypeScript data objects to the caller.

---

## 11. Reusable Component Rules

Every base UI component located in `src/components/ui/` must meet these conditions:

1.  **Strict Type Safety**: Declare explicit TypeScript interfaces for all props.
2.  **Light/Dark mode compliance**: Rely entirely on CSS design variables (`var(--color-bg)`, `var(--color-text-muted)`) mapping directly to Tailwind class utilities to support instant theme switching.
3.  **Keyboard Accessibility**: Enforce correct keyboard focus rings, hover styles, and active click visual indicators.
4.  **Disabled States**: Provide custom `disabled` styling that prevents user events and lowers element opacity.
5.  **State Flags**: Incorporate visual `isLoading` indicators (spinners/pulsing states) where user actions call async functions.

---

## 12. Import Order

Consistently structure imports at the top of files:

```typescript
// 1. React & Next.js Core
import * as React from 'react'
import { useRouter } from 'next/navigation'

// 2. Third-Party Packages (Supabase, Lucide, etc.)
import { createClient } from '@supabase/supabase-js'
import { Plus } from 'lucide-react'

// 3. Application Aliased Paths (@/*)
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

// 4. Relative Path Imports
import { SidebarNav } from './SidebarNav'
import type { UserProps } from './types'
```

---

## 13. TypeScript Rules

*   **Strict Mode**: Set `"strict": true` globally.
*   **No Implicit Any**: Explicitly type every function parameter, object structure, and API response. Use of `any` is strictly prohibited.
*   **Utility Helpers**: Use built-in type helpers (`Pick`, `Omit`, `Partial`, `Readonly`) to generate safe sub-types from database schemas.

---

## 14. Performance Standards

*   **Payload Minimization**: Never import massive library bundles. Import single component entry points directly.
*   **Debounced Input**: Debounce all search boxes by `300ms` before initiating query requests.
*   **Virtualization**: Render virtualization for lists exceeding 100 rows to prevent DOM performance degradation.
*   **Asset Optimization**: Use Next.js `<Image />` for image layout and lazy load heavy client-only dynamic components.

---

## 15. Security Standards

*   **Service Key Safeguard**: Never commit the secret `service_role` key to Git, nor expose it to Client Components.
*   **Input Sanitization**: Escape input values to prevent cross-site scripting (XSS) when outputting dynamic content.
*   **Access Control**: Run user context validations on the server inside Server Actions and API routes before completing any mutation action.
*   **RLS Enforcement**: Ensure all tables have Row Level Security enabled to prevent access leaks via the public anon key.

---

## 16. Accessibility Standards

*   **Keyboard Navigation**: All interactive parts of a page must be focusable using the `Tab` key and interactive using `Space` / `Enter`.
*   **Aria Labels**: Apply descriptive `aria-label` tags to components that don't render visible text (like close icons or toggle buttons).
*   **Minimum Target Size**: Set all clickable surface targets to at least `44px` height/width to ensure proper interaction on mobile viewports.
*   **Focus Ring**: Every interactive element must display a visible focus outline when navigated via tab keys.

---

## 17. Git Commit Standards

Follow the Conventional Commits specification:

*   `feat`: A new user-facing feature.
*   `fix`: A bug fix or runtime patch.
*   `docs`: Documentation changes.
*   `style`: Formatting, design-system tweaks, or CSS variable adjustments.
*   `refactor`: Code changes that neither fix a bug nor add a feature.
*   `test`: Adding or modifying test scripts.
*   `chore`: Updating package dependencies, build configurations, or script settings.

**Example**: `feat(auth): integrate supabase client auth and deny-by-default middleware`

---

## 18. Code Review Checklist

Submit code only if it passes this baseline:

*   [ ] Does the build compile successfully (`npm run build`) without warning messages?
*   [ ] Are all TypeScript interfaces explicitly typed without using `any` or `ts-ignore`?
*   [ ] Has the design system spacing (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`) been followed exactly?
*   [ ] Are Server Components default-configured, and are Client Component labels used correctly?
*   [ ] Is the Supabase query secure, leveraging repositories instead of inline queries?
*   [ ] Do all interactive inputs have visible focus indicators and accessibility ARIA markers?
*   [ ] Has the `.env.local` been verified to ensure no service keys are exposed to the browser?

---

## 19. Testing Standards

*   **TypeScript Validation**: Run `tsc --noEmit` before commits to ensure type correctness.
*   **Manual Testing Loop**: Test components in both Dark and Light themes using the `/ui-preview` container page.
*   **Form Verification**: Test form submissions with empty inputs, invalid types, and slow network connection simulations (verifying loading state toggles).
*   **Browser Diagnostics**: Validate that the console is clean of errors, warnings, or layout reflow performance alerts.

---

## 20. Advanced Architectural Standards

To ensure strict decoupling, safety, and performance, all contributions must follow these advanced development standards:

1.  **Service Layer is Mandatory**: All business logic, transaction logic, and multi-entity orchestrations must go through a dedicated Service Layer (`src/services/`).
2.  **Single-Table Repositories**: Every repository must target and query exactly one database table.
3.  **No Repository Nesting**: Repositories must never call other repositories. Decouple cross-table connections by coordinates in the Service Layer.
4.  **Services Coordinate Repositories**: The Service Layer orchestrates and sequences operations across multiple repositories.
5.  **Thin Server Action Controllers**: Server Actions must function only as thin controllers. They handle user authentication check, request validation schema checks, invoke services, and return responses.
6.  **Business Logic Placement**: Business logic belongs exclusively in the Service Layer, not in Server Actions or Repositories.
7.  **Typesafe DB Client Integration**: All database queries must run through Supabase clients typed with the generated `Database` schema types.
8.  **Cryptographically Safe IDs**: Never use `Math.random()` to generate IDs. Use cryptographically secure methods like `crypto.randomUUID()` or database-level defaults.
9.  **No Native Dialog Blocks**: Never use `window.confirm()` or native alerts. Use custom modal confirm overlays (`ConfirmDialog`) that match the design system.
10. **No Simulated Local Persistence**: Do not store business-domain records or simulate persistence in `localStorage`. Database integration is mandatory for business data.
11. **Strict Input Validation**: All user actions and mutation requests require server-side validation using the centralized validation schemas.
12. **Mandatory Permission Checks**: Every mutation request must undergo explicit authentication and session permission validation checks.
13. **Parallel Query Optimization**: Prefer concurrent queries via `Promise.all()` over sequential `await` expressions for independent database lookups.
