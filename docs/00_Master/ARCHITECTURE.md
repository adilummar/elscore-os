# El Score OS — Software Architecture Guide

This document describes the complete technical software architecture of El Score OS. It defines the structural boundaries, layer responsibilities, data workflows, authentication/permission lifecycles, folder systems, and dependency constraints.

---

## 1. High-Level Architecture

El Score OS is built on a structured, layered architecture that strictly separates UI representation, network transport/controllers, business logic, data access, and database storage.

```
       [ Client-Side ]
              │
              ▼
   ┌──────────────────────┐
   │ Client UI Components │ (Forms, DataTables, Drawers, Modals)
   └──────────┬───────────┘
              │ (Invokes Mutation Actions / Fetches Relations)
              ▼
   [ Server-Side Edge Boundary ]
   ┌──────────────────────┐
   │    Server Actions    │ (Thin Controllers: verifies auth, validates schema)
   └──────────┬───────────┘
              │
              ▼
   ┌──────────────────────┐
   │    Service Layer     │ (Coordinated Business Rules & Orchestration workflows)
   └──────────┬───────────┘
              │
              ▼
   ┌──────────────────────┐
   │  Repository Layer    │ (Single-Table Data Access Objects: EQ, INSERT, UPDATE)
   └──────────┬───────────┘
              │
              ▼
   [ Supabase Cloud Database ]
   ┌──────────────────────┐
   │  Postgres Database   │ (Tables, Row-Level Security, Database Schema constraints)
   └──────────────────────┘
```

---

## 2. Responsibilities of Each Layer

### Client UI Components
- **Responsibility:** User experience, state presentation, event handling, and initial input parsing.
- **Constraints:** Must not perform database queries or invoke Supabase client builders directly for business data updates. Must execute client-side validation schema parsing (`zod.safeParse`) before dispatching payloads to Server Actions.

### Server Actions
- **Responsibility:** Act as thin API controllers (HTTP gateway wrappers).
- **Tasks:**
  1. Authenticate user sessions on the server side (`await verifyAuth()`).
  2. Validate request parameters against validation schemas.
  3. Call the corresponding Service Layer method.
  4. Return a standardized response shape (e.g., `{ success: true }` or `{ success: false, error: string }`) to the UI.
  5. Coordinate Next.js path cache revalidations (`revalidatePath()`).

### Service Layer (`src/services/`)
- **Responsibility:** The exclusive home of all business rules, calculations, transaction fallbacks, and multi-repository workflow orchestration.
- **Constraints:** Must not access Supabase directly. Must interface with database storage exclusively via the Repository Layer.

### Repository Layer (`src/repositories/`)
- **Responsibility:** Data access objects (DAOs). Translates application calls to Supabase API calls.
- **Constraints:** Strictly bound to **Rule 25** (one repository targets exactly one database table). No cross-table orchestration, no business rules evaluation, and no cross-repository imports or calls.

### Supabase Layer
- **Responsibility:** Persistent SQL storage, authentication session validation, storage bucket object storage, and Row-Level Security (RLS) policies compliance.

---

## 3. Data Flow

Data flows linearly down the architecture stack. Data reads from pages follow a streamlined path to keep page loads fast, while mutations follow the complete workflow path:

### Read Operations (Server Components & Pages)
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Page as Server Component / Page
    participant Repo as Table Repository
    participant DB as Supabase DB

    User->>Page: Navigates to registry path
    activate Page
    Page->>Repo: Fetch active rows (static method)
    activate Repo
    Repo->>DB: Select from Table
    activate DB
    DB-->>Repo: Database Rows Array
    deactivate DB
    Repo-->>Page: Type-Safe Model Array
    deactivate Repo
    Page-->>User: Server-Rendered HTML
    deactivate Page
```

### Mutation Operations (Create / Update / Delete)
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as Client UI Component
    participant Action as Server Action
    participant Service as Business Service
    participant RepoA as Repository A
    participant RepoB as Repository B
    participant DB as Supabase DB

    User->>UI: Submits Form
    activate UI
    UI->>UI: zod.safeParse() validation
    UI->>Action: Dispatch validated input DTO
    activate Action
    Action->>Action: verifyAuth() session check
    Action->>Action: zod.safeParse() server validation
    Action->>Service: Call orchestration method
    activate Service
    Service->>RepoA: Create Entity A
    activate RepoA
    RepoA->>DB: INSERT into Table A
    RepoA-->>Service: Void / Model A
    deactivate RepoA
    Service->>RepoB: Create Entity B (linked to A)
    activate RepoB
    RepoB->>DB: INSERT into Table B
    RepoB-->>Service: Void / Model B
    deactivate RepoB
    Service-->>Action: Completion / Success
    deactivate Service
    Action-->>UI: { success: true }
    deactivate Action
    UI-->>User: Renders success toast & closes modal
    deactivate UI
```

---

## 4. Authentication Flow

El Score OS enforces server-side verification using standard session token authentication checks:

```mermaid
sequenceDiagram
    autonumber
    participant Client as Client Component
    participant Action as Server Action / Route
    participant AuthHelper as verifyAuth() Helper
    participant Supabase as Supabase Server Client
    participant AuthAPI as Supabase Auth Server

    Client->>Action: Invoke protected Server Action
    activate Action
    Action->>AuthHelper: await verifyAuth()
    activate AuthHelper
    AuthHelper->>Supabase: Get authenticated server client
    AuthHelper->>Supabase: supabase.auth.getUser()
    activate Supabase
    Supabase->>AuthAPI: Verify JWT authenticity
    AuthAPI-->>Supabase: Valid Decoded Token / User Object
    Supabase-->>AuthHelper: User Object
    deactivate Supabase
    AuthHelper-->>Action: User Object (Auth Approved)
    deactivate AuthHelper
    Action->>Action: Execute business service logic...
    Action-->>Client: Returns success response
    deactivate Action
```

*Note: If `supabase.auth.getUser()` fails or returns null, the helper immediately throws an `Error('Unauthorized access')` which is returned as `{ success: false, error: errMsg }` to block logic execution.*

---

## 5. Permission Flow

Permissions are checked at both the application level and the database level:

1. **Service Layer Permissions Check:** Before triggering critical queries (such as bulk updates or deletion of parent profiles), services check employee/coordinator roles against user context.
2. **Row-Level Security (RLS):** Supabase database tables enforce RLS policies based on auth claims. Every server client initialization reads headers and matches the user ID to PostgreSQL permissions tables (`lead.assigned_sales_id`, `created_by`, etc.), verifying that the executing agent has permission to alter the rows.

---

## 6. Folder Architecture

The codebase separates concerns across specific directories:

- `/src/app/` - **Routing & Layouts Layer:** Routing configurations, dashboard navigation wrappers, and Server Component page containers.
- `/src/services/` - **Business Orchestration Layer:** Contains domain-specific business scripts. Coordination across multiple repositories lives here.
- `/src/repositories/` - **Data Access Layer:** Class wrappers hosting raw SQL or Supabase queries targeting exactly one matching database table.
- `/src/lib/validation/` - **Validation Schema Layer:** Contains Zod schemas used to validate form input objects client-side and server-side.
- `/src/lib/constants/` - **Constants & Enums Layer:** Hosts database status enums, constants, and lookup metadata (e.g. `LeadStatus`).
- `/src/components/ui/` - **Presentational UI Layer:** Reusable design system primitives (DataTable, Badge, Textarea) with strict styling guidelines.

---

## 7. Module Architecture

Modules represent functional boundaries (such as Leads, Demos, Admissions, Payments). Each module should maintain a clean vertical structure:

```
[Module Domain: Lead]
  ├── src/lib/validation/lead.schema.ts   --> Domain constraints & lengths validation
  ├── src/lib/constants/leadStatus.ts     --> Domain state enums (BR-033)
  ├── src/repositories/LeadRepository.ts   --> Direct lead database access
  ├── src/services/LeadService.ts         --> Business workflows & orchestration
  └── src/app/dashboard/revenue/leads/    --> Pages, views, and actions (controllers)
```

---

## 8. Naming Conventions

- **Services:** PascalCase with a `Service` suffix (e.g., `LeadService.ts`, `PaymentService.ts`).
- **Repositories:** PascalCase with a `Repository` suffix (e.g., `LeadRepository.ts`, `ParentRepository.ts`).
- **Server Actions:** camelCase starting with the action verb and ending with an `Action` suffix (e.g., `createLeadAction`, `bulkDeleteLeadsAction`).
- **Validation Schemas:** camelCase ending with a `ValidationSchema` suffix (e.g., `leadValidationSchema`, `parentValidationSchema`).
- **UI Components:** PascalCase corresponding to the component element name (e.g., `LeadDetailsDrawer.tsx`, `DataTable.tsx`).

---

## 9. Dependency Rules

To prevent circular dependencies and architectural leaks, files must follow strict directional import rules:

1. **Pages / Server Components** can import:
   - Server Actions, Services, Repositories, Helpers, and UI Components.
2. **Server Actions** can import:
   - Services, Validation Schemas, and Types.
   - *Must not import Repositories directly (use the Service Layer).*
3. **Services** can import:
   - Repositories, Validation Schemas, Constants, and Helper Utilities.
   - *Must not import Server Actions, Pages, or Next.js cache APIs (revalidatePath).*
   - *Must not import or initialize Supabase clients directly.*
4. **Repositories** can import:
   - Supabase client config builders, Database types, and Table-specific interfaces.
   - *Must not import Services, Server Actions, or other Repositories.*
5. **UI Components** can import:
   - UI primitives, Validation Schemas, Utility helpers, and Server Actions.
   - *Must not import Repositories, Services, or server-only Supabase clients.*
