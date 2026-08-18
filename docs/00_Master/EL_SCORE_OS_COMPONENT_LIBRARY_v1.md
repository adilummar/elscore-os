EL SCORE OS COMPONENT LIBRARY v1

1. Layout Components

AppShell

Purpose

Entire application layout.

Contains

Sidebar

Topbar

Main Content

Footer (optional)

Used By

Every authenticated page.

Sidebar

Contains

Logo

Navigation

Module Switcher

User Profile

Logout

Features

✓ Collapse

✓ Active Menu

✓ Permission Based

✓ Badge Support

Topbar

Contains

Breadcrumb

Global Search

Notifications

Theme Toggle

User Menu

Page Header

Contains

Title

Description

Breadcrumb

Primary Button

2. Buttons

Primary Button

<Button />

Use

Create

Save

Submit

Continue

Secondary Button

Gray

Outline Button

Border only

Ghost Button

Toolbar

Danger Button

Delete

Cancel

Archive

Icon Button

Example

Search

Edit

Delete

Refresh

Split Button

Example

Save ▼

3. Form Components

Text Input

Text Area

Search Box

Email

Phone

Number

Currency

Password

Select

Multi Select

Checkbox

Radio

Toggle Switch

Date Picker

Date Range

Time Picker

File Upload

Avatar Upload

Rich Text Editor

4. Table Components

DataTable

Supports

✓ Pagination

✓ Search

✓ Filters

✓ Export

✓ Sorting

✓ Bulk Select

✓ Row Actions

Column Visibility

Hide

Show

Reorder

Table Toolbar

Contains

Search

Filters

Export

Refresh

Create

Pagination

Reusable

5. Cards

Basic Card

Metric Card

Total Leads

250

KPI Card

Revenue

₹250,000

User Card

Tutor Card

Student Card

Payment Card

6. Navigation

Breadcrumb

Tabs

Stepper

Module Switcher

7. Status Components

Badge

Types

Success

Warning

Info

Danger

Neutral

Status Pill

Example

Demo Scheduled

Progress Badge

Example

72%

8. Feedback Components

Toast

Alert

Success Banner

Warning Banner

Error Banner

Confirmation Dialog

Delete Dialog

9. Loading Components

Skeleton

Table Skeleton

Card Skeleton

Form Skeleton

Spinner

Only small areas.

10. Empty States

Empty Table

Empty Search

Empty Module

No Permission

Offline

11. Modal Components

Center Modal

Drawer

Full Screen Form

Preview Modal

12. Dashboard Components

Statistic Card

Chart Card

Activity Feed

Recent Items

Calendar Widget

Notification Widget

13. Business Components

These are reusable across modules.

User Selector

Employee Selector

Tutor Selector

Student Selector

Lead Selector

Payment Status

Status Timeline

Notes Timeline

Attachment Viewer

Audit Log

14. Search Components

Global Search

Quick Search

Filter Panel

Saved Filters

15. Utilities

Avatar

Tooltip

Popover

Divider

Accordion

Timeline

Tags

Chips

Copy Button

QR Code

Barcode

16. Charts

Standard

Line

Bar

Pie

Area

Donut

Heatmap

Gauge

17. Permissions

Every component supports

View

Create

Edit

Delete

Export

18. Naming Convention

Button.tsx

Input.tsx

Table.tsx

Drawer.tsx

Modal.tsx

Badge.tsx

MetricCard.tsx

Never

buttonnew.tsx

table2.tsx

Component.tsx

19. AI Rules

Before creating a component

AI must check

Does this component already exist?

↓

YES

Reuse it.

↓

NO

Create reusable version.

↓

Never duplicate.