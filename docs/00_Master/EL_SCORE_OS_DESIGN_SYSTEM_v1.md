EL SCORE OS DESIGN SYSTEM v1.0

1. Purpose

The El Score OS Design System defines the visual language, interaction standards, reusable components, and UX principles used across every module of El Score OS.

Every screen, component, form, table, dashboard, and workflow must follow this document.

2. Design Philosophy

El Score OS combines

Enterprise usability (HubSpot)

Modern SaaS appearance (Linear)

Apple's simplicity

Notion's clarity

The design prioritizes:

Speed

Readability

Consistency

Reusability

Scalability

Every UI decision should reduce cognitive load.

3. Theme

Supported Themes

✓ Dark

✓ Light

Theme switching must be available globally.

Remember the selected theme.

4. Brand Identity

Wordmark

EL SCORE OS

Style

Uppercase

Inter SemiBold

Letter spacing: 0.08em

Accent

Indigo

No gradients.

No unnecessary illustrations.

Minimal professional branding.

5. Typography

Font

Inter

Hierarchy

Text Alignment

Left only

Never justify text.

6. Color System

Primary

Indigo

Purpose

Primary Buttons

Links

Active Menu

Selected Row

Focus Ring

Success

Green

Used for

Paid

Active

Success

Completed

Warning

Amber

Used for

Pending

Follow-up

Waiting

Danger

Red

Used for

Delete

Failed

Cancelled

Overdue

Info

Blue

Used for

Information

Tips

System notices

Neutral

Gray

Used for

Disabled

Draft

Empty states

7. Border Radius

Global Radius

12px

Buttons

12px

Cards

12px

Inputs

12px

Tables

12px

Dropdowns

12px

Modals

16px

8. Shadows

Minimal.

Only three levels.

Small

Cards

Medium

Dropdown

Large

Modal

Never excessive shadows.

9. Spacing System

Use only

4

8

12

16

20

24

32

40

48

64

No random spacing values.

10. Icons

Library

Lucide

Size

18

Default

Muted Gray

Active

Indigo

11. Buttons

Types

Primary

Secondary

Outline

Ghost

Danger

Loading

Disabled

Primary

Filled Indigo

Secondary

Gray background

Danger

Filled Red

Loading

Spinner inside button.

Button disabled while loading.

12. Inputs

All inputs must have

✓ Label

✓ Placeholder

✓ Validation

✓ Required indicator

✓ Helper text

✓ Error message

Supported

Text

Textarea

Email

Phone

Date

Date Range

Currency

Number

Password

Search

Dropdown

Multi Select

Checkbox

Radio

Switch

File Upload

13. Tables

Every table must support

✓ Search

✓ Filter

✓ Sort

✓ Pagination

✓ Sticky Header

✓ Hover

✓ Bulk Select

✓ Export

✓ Responsive

✓ Loading Skeleton

✓ Empty State

Columns must never wrap unnecessarily.

14. Cards

Every card contains

Title

Description

Actions

Optional Status

Optional Badge

Optional Metrics

15. Status Badges

Universal Status

Success

Warning

Danger

Info

Neutral

Every module uses the same badge colors.

Never invent new status colors.

16. Forms

Every form must include

Validation

Required Field

Unsaved Changes Warning

Cancel

Save

Loading State

Error State

Success Toast

No Auto Save

17. Modals

Small edits

Centered Modal

Large forms

Right Drawer

Complex workflows

Fullscreen Page

18. Notifications

Position

Top Right

Types

Success

Warning

Error

Info

Duration

4 seconds

Errors remain until dismissed.

19. Loading States

Use

Skeleton Loaders

Never use full-page spinners unless absolutely necessary.

Skeletons should resemble actual content.

20. Empty States

Every page requires an intentional empty state.

Must include

Illustration/Icon

Title

Description

Primary Action

Example

No Leads Yet

Create your first Lead.

[ New Lead ]

21. Navigation

Sidebar

Collapsible

Icons

Active Indicator

Role Based

Searchable

Favorites (Future)

Top Navigation

Search

Notifications

Theme Switch

Profile

Logout

22. Dashboard Standards

Dashboard cards contain

Title

Metric

Trend

Comparison

Action

Never overload one dashboard.

23. Accessibility

Keyboard navigation

Visible focus ring

ARIA labels

Contrast compliant

Screen reader friendly

Minimum click target

44px

24. Animations

Minimal only.

Allowed

Fade

Scale

Slide

Hover

Duration

150–250ms

Never animate business workflows unnecessarily.

25. Page Layout

Every page follows

Page Title

Breadcrumb

Primary Action

Filters

Content

Pagination

26. Error Pages

Every module must include

404

403

500

Offline

Permission Denied

27. Responsive Breakpoints

Desktop

Primary

Tablet

Supported

Mobile

Basic support

Primary optimization target

Desktop

28. Reusable Components

Every reusable component lives in

src/components/ui/

Components

Button

Input

Select

Table

Modal

Drawer

Card

Badge

Avatar

Breadcrumb

Tabs

Toast

Alert

SearchBox

Pagination

EmptyState

Skeleton

Loader

StatCard

MetricCard

ConfirmDialog

FileUploader

DatePicker

DataGrid

29. Folder Structure

src/

components/

    ui/

    layout/

    forms/

    tables/

    charts/

lib/

hooks/

services/

types/

constants/

styles/

30. Naming Convention

Components

LeadTable.tsx

LeadForm.tsx

PaymentCard.tsx

Hooks

useLead.ts

usePayments.ts

Types

Lead.ts

Payment.ts

Never use

component.tsx

new.tsx

table1.tsx

page2.tsx

31. UX Rules

Maximum three clicks to reach any primary action.

Never hide critical actions in menus.

Display destructive actions separately.

Use confirmation dialogs for delete, cancel, and irreversible actions.

Keep primary actions in consistent locations across screens.

Avoid horizontal scrolling except for large data tables.

32. Performance Standards

Lazy load heavy modules.

Use pagination instead of loading all records.

Debounce search inputs.

Optimize images and icons.

Keep bundle size minimal by importing only what is needed.

33. AI Development Rules

Every AI-generated screen must:

Follow this Design System without exception.

Reuse existing UI components before creating new ones.

Never introduce new colors, spacing values, typography, or interaction patterns.

Respect the database schema exactly as defined.

Maintain visual consistency with all existing El Score OS screens.