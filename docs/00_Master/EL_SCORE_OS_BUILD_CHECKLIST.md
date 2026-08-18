# El Score OS — Master Build Checklist

> **Legend:**  ☑ Complete &nbsp;|&nbsp; ☐ Pending &nbsp;|&nbsp; 🔧 In Progress &nbsp;|&nbsp; ⚠️ Known Issue

---

## Phase 0 — Foundation

### Design System
- ☑ CSS design tokens (colors, spacing, typography, radii, shadows)
- ☑ Dark mode / Light mode theme
- ☑ SSR-safe theme initialization (`next/script` + `theme-init.js`)
- ☑ No hydration warnings on theme class
- ☑ Global font (Inter via `next/font/google`)
- ☑ `globals.css` with utility animations and base resets
- ☑ `cn()` utility (`clsx` + `tailwind-merge`)

### UI Component Library (`src/components/ui/`)
- ☑ Alert
- ☑ Avatar
- ☑ Badge
- ☑ Breadcrumb
- ☑ Button (variants: primary, secondary, outline, ghost, danger)
- ☑ Card (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- ☑ Checkbox
- ☑ ComingSoon (placeholder page template)
- ☑ ConfirmDialog
- ☑ DataTable (sort, search, filter, paginate, select, column visibility, skeleton, empty state)
- ☑ Divider
- ☑ Drawer (right slide-over, portal-based)
- ☑ EmptyState
- ☑ Input (password toggle, search clear, loading, prefix/suffix)
- ☑ Modal (portal-based, ESC close)
- ☑ Radio
- ☑ Select
- ☑ Skeleton
- ☑ Switch
- ☑ Textarea
- ☑ Tooltip

### Layout System (`src/components/layout/`)
- ☑ AppShell (shell coordinator)
- ☑ Sidebar (collapsible, mobile overlay)
- ☑ SidebarNav (active link detection, `<Link>` navigation)
- ☑ Topbar (dynamic breadcrumbs from pathname)
- ☑ ThemeToggle
- ☑ NotificationsMenu (static demo data)
- ☑ ProfileMenu (avatar, logout action)

### Infrastructure
- ☑ Next.js 16 App Router project scaffold
- ☑ TypeScript strict mode
- ☑ Supabase client (browser + server)
- ☑ `@/` path aliases configured
- ☑ Middleware auth guard
- ☑ `.env.local` configured

---

## Phase 1 — Authentication & Core Shell

### Authentication
- ☑ Login page (`/login`)
- ☑ Server-side auth guard in dashboard layout
- ☑ Supabase Auth (email/password)
- ☑ Logout action (Server Action)
- ☐ Forgot password flow
- ☐ Session timeout handling
- ☐ Auth error messages (invalid credentials, etc.)

### Dashboard Shell
- ☑ Dashboard layout (`/dashboard`)
- ☑ Overview page with greeting and module cards
- ☑ Breadcrumbs (auto-generated from pathname)
- ☑ Theme toggle (dark / light)
- ☑ Notifications bell (static demo)
- ☑ Profile menu (avatar, email, logout)
- ☑ Responsive sidebar (desktop collapse + mobile overlay)
- ☑ Navigation structure (Platform / Revenue Engine / Academic OS)
- ☑ All 15 routes mapped with placeholder pages

---

## Phase 2 — Revenue Engine

### Revenue Dashboard (`/dashboard/revenue`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ KPI cards (Total Leads, Demos Scheduled, Admissions, Revenue)
- ☐ Conversion funnel chart
- ☐ Recent activity feed
- ☐ Loading skeleton

### Lead Management (`/dashboard/revenue/leads`)
- ☑ Lead List page (DataTable with sort, search, filter, pagination)
- ☑ Lead status badge (new / contacted / qualified / inactive)
- ☑ Lead Details Drawer (read-only)
- ☑ Lead parent contact info (separate query — no FK assumption)
- ☑ Row click → opens drawer
- ☑ Loading state (`loading.tsx`)
- ☑ Error state (`error.tsx`)
- ☑ Create Lead button → placeholder modal
- ☐ Create Lead form (Server Action → insert into `lead` table)
- ☐ Edit Lead form
- ☐ Delete Lead (with ConfirmDialog)
- ☐ Bulk Actions (bulk status change, bulk delete)
- ☐ Export CSV (currently disabled with tooltip)
- ☐ Import CSV
- ☐ Lead Tags
- ☐ Activity Timeline (real data from DB)
- ☐ Notes / Staff Remarks (create, edit, delete)
- ☐ Attachments (file upload)
- ☐ Lead History log (audit trail)
- ☐ Assign lead to sales rep

### Demo Module (`/dashboard/revenue/demo`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Demo List (DataTable)
- ☐ Schedule Demo form
- ☐ Demo status management
- ☐ Link demo to lead
- ☐ Demo Details Drawer
- ☐ Tutor assignment
- ☐ Demo Feedback

### Admissions (`/dashboard/revenue/admissions`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Admissions List
- ☐ Admission Detail
- ☐ Status workflow (applied → reviewed → accepted → enrolled)
- ☐ Link to Lead and Student

### Payments (`/dashboard/revenue/payments`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Payments List
- ☐ Invoice generation
- ☐ Payment status (pending / paid / overdue)
- ☐ Payment receipts

### Sales (`/dashboard/revenue/sales`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Sales rep list
- ☐ Lead assignment
- ☐ Performance metrics

### Revenue Reports (`/dashboard/revenue/reports`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Conversion rate report
- ☐ Revenue by source
- ☐ Lead aging report
- ☐ Date range filters
- ☐ Export to PDF / CSV

### Revenue Settings (`/dashboard/revenue/settings`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Lead status config
- ☐ Source config
- ☐ Notification preferences

---

## Phase 3 — Academic OS

### Academic Dashboard (`/dashboard/academic`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Active students count
- ☐ Classes today
- ☐ Attendance rate
- ☐ Tutor utilization

### Tutors (`/dashboard/academic/tutors`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Tutor List (DataTable)
- ☐ Tutor Details Drawer
- ☐ Add Tutor form
- ☐ Edit / Deactivate Tutor
- ☐ Tutor availability schedule

### Classes (`/dashboard/academic/classes`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Class List (DataTable)
- ☐ Schedule Class form
- ☐ Class Detail Drawer
- ☐ Assign tutor + students to class
- ☐ Class status (scheduled / completed / cancelled)

### Attendance (`/dashboard/academic/attendance`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Attendance List
- ☐ Mark Attendance form
- ☐ Attendance by class / student / date
- ☐ Export attendance report

### Students (`/dashboard/academic/students`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Student List (DataTable)
- ☐ Student Details Drawer
- ☐ Link student to parent
- ☐ Enrollment history

### Academic Reports (`/dashboard/academic/reports`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Attendance report
- ☐ Class completion report
- ☐ Student progress report

### Academic Settings (`/dashboard/academic/settings`)
- ☑ Page exists (ComingSoon placeholder)
- ☐ Grade / Syllabus config
- ☐ Scheduling preferences

---

## Phase 4 — Cross-Cutting Features

### Search
- ☑ Per-table search in DataTable
- ☐ Global search (across leads, students, tutors)

### Notifications
- ☑ Notifications bell (static demo data)
- ☐ Real-time notifications from DB
- ☐ Mark as read persisted to DB
- ☐ Push notifications

### User Profile
- ☐ Profile settings page (`/dashboard/profile`)
- ☐ Change password
- ☐ Update display name
- ☐ Avatar upload

### System Settings
- ☐ System settings page (`/dashboard/settings`)
- ☐ Organisation details
- ☐ User management / role assignment
- ☐ Audit log viewer

---

## Final QA Checklist

### Runtime Quality
- ☐ Zero runtime errors in browser console
- ☐ Zero TypeScript compiler errors (`npm run build`)
- ☐ Zero hydration warnings
- ☐ No dead buttons (every button navigates, opens overlay, or is disabled with tooltip)
- ☐ No broken routes (every nav link resolves to a page)
- ☐ No 404s on static assets

### Accessibility
- ☐ All interactive elements keyboard accessible
- ☐ Focus-visible outlines on all controls
- ☐ ARIA roles and labels on modals, drawers, alerts
- ☐ Colour contrast meets WCAG AA
- ☐ Form fields have associated labels

### Performance
- ☐ Production build passes (`npm run build`)
- ☐ No unoptimised images (`next/image` used where applicable)
- ☐ No unnecessary client components (use RSC where possible)
- ☐ No large bundle warnings

### Responsive Layout
- ☐ Mobile (320px+) — sidebar collapses to overlay
- ☐ Tablet (768px+) — layout adjusts correctly
- ☐ Desktop (1280px+) — full layout

### Deployment
- ☐ Environment variables documented
- ☐ Supabase RLS policies reviewed
- ☐ Production build deployed and verified
- ☐ Auth redirect flows tested in production

---

*Last updated: 2026-07-12*
*Maintained by: AI Agent + Product Owner*
