# El Score OS — Database Schema

> **Auto-generated** from PostgREST OpenAPI specification.
> Source  : `https://iqozyvcclhexkfpnxqpw.supabase.co/rest/v1/`
> Generated : 2026-07-11T15:58:37.198Z
> **Read-only inspection — nothing was modified.**

## Tables at a Glance

| # | Table | Columns | Required (NOT NULL) |
|---|-------|---------|---------------------|
| 1 | [`admission`](#table-admission) | 21 | 14 |
| 2 | [`demo`](#table-demo) | 21 | 10 |
| 3 | [`lead`](#table-lead) | 20 | 9 |
| 4 | [`master_currency`](#table-master_currency) | 5 | 1 |
| 5 | [`master_grade`](#table-master_grade) | 5 | 5 |
| 6 | [`master_language`](#table-master_language) | 5 | 2 |
| 7 | [`master_lead_source`](#table-master_lead_source) | 5 | 2 |
| 8 | [`master_payment_method`](#table-master_payment_method) | 5 | 2 |
| 9 | [`master_subject`](#table-master_subject) | 5 | 4 |
| 10 | [`master_syllabus`](#table-master_syllabus) | 5 | 2 |
| 11 | [`parent`](#table-parent) | 16 | 9 |
| 12 | [`payment`](#table-payment) | 18 | 12 |
| 13 | [`student`](#table-student) | 13 | 7 |

---

## Table: `admission` {#table-admission}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `admission_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `admission_no` | string | text | `NOT NULL` |  |
| `lead_id` | string | uuid | `NOT NULL` | Note:
This is a Foreign Key to `lead.lead_id`.<fk table='lead' column='lead_id'/> |
| `student_id` | string | uuid | `NOT NULL` |  |
| `sales_executive_id` | string | uuid | nullable |  |
| `demo_id` | string | uuid | nullable | Note:
This is a Foreign Key to `demo.demo_id`.<fk table='demo' column='demo_id'/> |
| `admission_date` | string | date | `NOT NULL` |  |
| `purchased_hours` | integer | integer | `NOT NULL` |  |
| `hourly_rate` | number | numeric | `NOT NULL` |  |
| `currency` | string | character varying | `NOT NULL` |  |
| `offer_name` | string | character varying | nullable |  |
| `discount_amount` | number | numeric | nullable |  |
| `total_amount` | number | numeric | `NOT NULL` |  |
| `payment_status` | string | character varying | `NOT NULL` |  |
| `admission_status` | string | character varying | `NOT NULL` |  |
| `academic_handover_status` | string | character varying | `NOT NULL` |  |
| `remarks` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `admission_id`, `admission_no`, `lead_id`, `student_id`, `admission_date`, `purchased_hours`, `hourly_rate`, `currency`, `total_amount`, `payment_status`, `admission_status`, `academic_handover_status`, `created_at`, `updated_at`

---

## Table: `demo` {#table-demo}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `demo_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `demo_no` | string | text | `NOT NULL` |  |
| `lead_id` | string | uuid | `NOT NULL` | Note:
This is a Foreign Key to `lead.lead_id`.<fk table='lead' column='lead_id'/> |
| `student_id` | string | uuid | `NOT NULL` |  |
| `subject` | string | character varying | `NOT NULL` |  |
| `tutor_id` | string | uuid | nullable |  |
| `coordinator_id` | string | uuid | nullable |  |
| `demo_date` | string | date | `NOT NULL` |  |
| `demo_time` | string | time without time zone | `NOT NULL` |  |
| `meeting_link` | string | text | nullable |  |
| `attendance` | string | character varying | nullable |  |
| `demo_status` | string | character varying | `NOT NULL` |  |
| `strengths` | string | text | nullable |  |
| `weaknesses` | string | text | nullable |  |
| `roadmap` | string | text | nullable |  |
| `recommendation` | string | text | nullable |  |
| `remarks` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `demo_id`, `demo_no`, `lead_id`, `student_id`, `subject`, `demo_date`, `demo_time`, `demo_status`, `created_at`, `updated_at`

---

## Table: `lead` {#table-lead}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `lead_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `lead_no` | string | text | `NOT NULL` |  |
| `parent_id` | string | uuid | `NOT NULL` |  |
| `assigned_sales_id` | string | uuid | nullable |  |
| `lead_source` | string | character varying | `NOT NULL` |  |
| `marketing_campaign` | string | character varying | nullable |  |
| `qualification_status` | string | character varying | `NOT NULL` |  |
| `lead_status` | string | character varying | `NOT NULL` |  |
| `priority` | string | character varying | nullable |  |
| `last_contact_date` | string | timestamp with time zone | nullable |  |
| `next_followup_date` | string | timestamp with time zone | nullable |  |
| `first_response_at` | string | timestamp with time zone | nullable |  |
| `remarks` | string | text | nullable |  |
| `inactive_date` | string | date | nullable |  |
| `reactivation_date` | string | date | nullable |  |
| `status` | string | character varying | `NOT NULL` |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `lead_id`, `lead_no`, `parent_id`, `lead_source`, `qualification_status`, `lead_status`, `status`, `created_at`, `updated_at`

---

## Table: `master_currency` {#table-master_currency}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `currency_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `currency_name` | string | text | nullable |  |
| `display_order` | integer | integer | nullable |  |
| `status` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | nullable |  |

**Primary / NOT NULL columns:** `currency_id`

---

## Table: `master_grade` {#table-master_grade}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `grade_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `grade_name` | string | text | `NOT NULL` |  |
| `display_order` | integer | integer | `NOT NULL` |  |
| `status` | string | text | `NOT NULL` |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |

**Primary / NOT NULL columns:** `grade_id`, `grade_name`, `display_order`, `status`, `created_at`

---

## Table: `master_language` {#table-master_language}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `language_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `language_name` | string | text | `NOT NULL` |  |
| `display_order` | integer | integer | nullable |  |
| `status` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | nullable |  |

**Primary / NOT NULL columns:** `language_id`, `language_name`

---

## Table: `master_lead_source` {#table-master_lead_source}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `lead_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `source_name` | string | text | `NOT NULL` |  |
| `display_order` | integer | integer | nullable |  |
| `status` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | nullable |  |

**Primary / NOT NULL columns:** `lead_id`, `source_name`

---

## Table: `master_payment_method` {#table-master_payment_method}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `payment_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `payment_name` | string | text | `NOT NULL` |  |
| `display_order` | integer | integer | nullable |  |
| `status` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | nullable |  |

**Primary / NOT NULL columns:** `payment_id`, `payment_name`

---

## Table: `master_subject` {#table-master_subject}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `subject_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `subject_name` | string | text | `NOT NULL` |  |
| `display_order` | integer | integer | `NOT NULL` |  |
| `status` | string | text | `NOT NULL` |  |
| `created_at` | string | timestamp with time zone | nullable |  |

**Primary / NOT NULL columns:** `subject_id`, `subject_name`, `display_order`, `status`

---

## Table: `master_syllabus` {#table-master_syllabus}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `syllabus_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `syllabus_name` | string | text | `NOT NULL` |  |
| `display_order` | integer | integer | nullable |  |
| `status` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | nullable |  |

**Primary / NOT NULL columns:** `syllabus_id`, `syllabus_name`

---

## Table: `parent` {#table-parent}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `parent_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `parent_no` | string | text | `NOT NULL` |  |
| `parent_name` | string | character varying | `NOT NULL` |  |
| `phone_number` | string | character varying | `NOT NULL` |  |
| `whatsapp_number` | string | character varying | nullable |  |
| `email` | string | character varying | nullable |  |
| `country` | string | character varying | `NOT NULL` |  |
| `city` | string | character varying | nullable |  |
| `language_id` | string | uuid | nullable | Note:
This is a Foreign Key to `master_language.language_id`.<fk table='master_language' column='language_id'/> |
| `preferred_contact_method` | string | character varying | `NOT NULL` |  |
| `remarks` | string | text | nullable |  |
| `status` | string | character varying | `NOT NULL` |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `parent_id`, `parent_no`, `parent_name`, `phone_number`, `country`, `preferred_contact_method`, `status`, `created_at`, `updated_at`

---

## Table: `payment` {#table-payment}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `payment_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `payment_no` | string | text | `NOT NULL` |  |
| `admission_id` | string | uuid | `NOT NULL` | Note:
This is a Foreign Key to `admission.admission_id`.<fk table='admission' column='admission_id'/> |
| `payment_date` | string | date | `NOT NULL` |  |
| `payment_type` | string | character varying | `NOT NULL` |  |
| `payment_method` | string | character varying | `NOT NULL` |  |
| `currency` | string | character varying | `NOT NULL` |  |
| `amount_paid` | number | numeric | `NOT NULL` |  |
| `hours_added` | integer | integer | `NOT NULL` |  |
| `transaction_reference` | string | character varying | nullable |  |
| `receipt_url` | string | text | nullable |  |
| `payment_status` | string | character varying | `NOT NULL` |  |
| `received_by` | string | uuid | nullable |  |
| `remarks` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `payment_id`, `payment_no`, `admission_id`, `payment_date`, `payment_type`, `payment_method`, `currency`, `amount_paid`, `hours_added`, `payment_status`, `created_at`, `updated_at`

---

## Table: `student` {#table-student}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `student_id` | string | uuid | `NOT NULL` | Note:
This is a Primary Key.<pk/> |
| `student_no` | string | text | `NOT NULL` |  |
| `parent_id` | string | uuid | `NOT NULL` | Note:
This is a Foreign Key to `parent.parent_id`.<fk table='parent' column='parent_id'/> |
| `student_name` | string | character varying | `NOT NULL` |  |
| `grade_id` | string | uuid | nullable | Note:
This is a Foreign Key to `master_grade.grade_id`.<fk table='master_grade' column='grade_id'/> |
| `syllabus_id` | string | uuid | nullable | Note:
This is a Foreign Key to `master_syllabus.syllabus_id`.<fk table='master_syllabus' column='syllabus_id'/> |
| `language_id` | string | uuid | nullable | Note:
This is a Foreign Key to `master_language.language_id`.<fk table='master_language' column='language_id'/> |
| `remarks` | string | text | nullable |  |
| `status` | string | character varying | `NOT NULL` |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `student_id`, `student_no`, `parent_id`, `student_name`, `status`, `created_at`, `updated_at`

---

## Table: `employee` {#table-employee}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `employee_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_no` | string | text | `NOT NULL` | Unique index constraint. |
| `first_name` | string | text | `NOT NULL` |  |
| `last_name` | string | text | `NOT NULL` |  |
| `email` | string | text | `NOT NULL` | Unique index constraint. |
| `phone_number` | string | text | `NOT NULL` | Unique index constraint. |
| `address` | string | text | nullable |  |
| `dob` | string | date | `NOT NULL` |  |
| `status` | string | text | `NOT NULL` | Valid values: Active, Inactive, Archived. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `employee_id`, `employee_no`, `first_name`, `last_name`, `email`, `phone_number`, `dob`, `status`, `created_at`, `updated_at`

---

## Table: `user_account` {#table-user_account}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `user_account_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_id` | string | uuid | `NOT NULL` | Foreign Key to `employee.employee_id`. |
| `user_id` | string | uuid | nullable | Foreign Key to `auth.users.id`. |
| `username` | string | text | `NOT NULL` | Unique index constraint. |
| `status` | string | text | `NOT NULL` | Valid values: Active, Inactive, Locked. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `user_account_id`, `employee_id`, `username`, `status`, `created_at`, `updated_at`

---

## Table: `employment_assignment` {#table-employment_assignment}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `employment_assignment_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_id` | string | uuid | `NOT NULL` | Foreign Key to `employee.employee_id`. |
| `department_id` | string | uuid | nullable | Foreign Key to `department.department_id`. |
| `designation_id` | string | uuid | nullable | Foreign Key to `designation.designation_id`. |
| `reporting_manager_id` | string | uuid | nullable | Foreign Key to `employee.employee_id`. |
| `working_schedule_id` | string | uuid | nullable | Foreign Key to `working_schedule.working_schedule_id`. |
| `attendance_policy_id` | string | uuid | nullable | Foreign Key to `attendance_policy.attendance_policy_id`. |
| `employment_status` | string | text | `NOT NULL` | Active, Probation, Confirmed, Archived. |
| `employment_type` | string | text | `NOT NULL` | Full Time, Part Time, Online Tutor, Freelancer, Contract. |
| `effective_date` | string | date | `NOT NULL` |  |
| `end_date` | string | date | nullable |  |
| `is_active` | boolean | boolean | `NOT NULL` | Active flag status. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `employment_assignment_id`, `employee_id`, `employment_status`, `employment_type`, `effective_date`, `is_active`, `created_at`, `updated_at`

---

## Table: `reporting_relationship` {#table-reporting_relationship}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `reporting_relationship_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_id` | string | uuid | `NOT NULL` | Foreign Key to `employee.employee_id`. |
| `manager_id` | string | uuid | nullable | Foreign Key to `employee.employee_id`. |
| `effective_date` | string | date | `NOT NULL` |  |
| `end_date` | string | date | nullable |  |
| `is_active` | boolean | boolean | `NOT NULL` | Active flag status. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `reporting_relationship_id`, `employee_id`, `effective_date`, `is_active`, `created_at`, `updated_at`

---

## Table: `department` {#table-department}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `department_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `name` | string | text | `NOT NULL` | Unique name constraint. |
| `status` | string | text | `NOT NULL` | Active, Inactive, Archived. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `department_id`, `name`, `status`, `created_at`, `updated_at`

---

## Table: `designation` {#table-designation}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `designation_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `name` | string | text | `NOT NULL` | Unique name constraint. |
| `status` | string | text | `NOT NULL` | Active, Inactive, Archived. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `designation_id`, `name`, `status`, `created_at`, `updated_at`

---

## Table: `role` {#table-role}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `role_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `name` | string | text | `NOT NULL` | Unique role name. |
| `status` | string | text | `NOT NULL` | Active, Inactive, Archived. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `role_id`, `name`, `status`, `created_at`, `updated_at`

---

## Table: `permission` {#table-permission}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `permission_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `name` | string | text | `NOT NULL` | Description name. |
| `code` | string | text | `NOT NULL` | Standardized capability code (unique, dot notation). |
| `category` | string | text | `NOT NULL` | HR, Academic, Revenue, system, etc. |
| `status` | string | text | `NOT NULL` | Active, Inactive, Archived. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `permission_id`, `name`, `code`, `category`, `status`, `created_at`, `updated_at`

---

## Table: `employee_role` {#table-employee_role}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `employee_role_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_id` | string | uuid | `NOT NULL` | Foreign Key to `employee.employee_id`. |
| `role_id` | string | uuid | `NOT NULL` | Foreign Key to `role.role_id`. |
| `is_primary` | boolean | boolean | `NOT NULL` | Primary active role flag. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `employee_role_id`, `employee_id`, `role_id`, `is_primary`, `created_at`

---

## Table: `role_permission` {#table-role_permission}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `role_permission_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `role_id` | string | uuid | `NOT NULL` | Foreign Key to `role.role_id`. |
| `permission_id` | string | uuid | `NOT NULL` | Foreign Key to `permission.permission_id`. |
| `scope` | string | text | `NOT NULL` | Own, Team, Department, Organization. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `role_permission_id`, `role_id`, `permission_id`, `scope`, `created_at`

---

## Table: `working_schedule` {#table-working_schedule}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `working_schedule_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `name` | string | text | `NOT NULL` | Unique schedule name. |
| `working_days` | array of strings | text[] | `NOT NULL` | Array of day names, e.g. {Monday, Tuesday}. |
| `start_time` | string | time | `NOT NULL` | Shift start time. |
| `end_time` | string | time | `NOT NULL` | Shift end time. |
| `break_duration_minutes` | integer | integer | `NOT NULL` | Shift break duration minutes. |
| `status` | string | text | `NOT NULL` | Active, Inactive. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `working_schedule_id`, `name`, `working_days`, `start_time`, `end_time`, `break_duration_minutes`, `status`, `created_at`, `updated_at`

---

## Table: `attendance_policy` {#table-attendance_policy}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `attendance_policy_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `name` | string | text | `NOT NULL` | Unique policy name. |
| `attendance_requirement` | string | text | `NOT NULL` | Required, Optional, Not Required. |
| `description` | string | text | nullable |  |
| `status` | string | text | `NOT NULL` | Active, Inactive. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `attendance_policy_id`, `name`, `attendance_requirement`, `status`, `created_at`, `updated_at`

---

## Table: `attendance` {#table-attendance}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `attendance_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_id` | string | uuid | `NOT NULL` | Foreign Key to `employee.employee_id`. |
| `attendance_date` | string | date | `NOT NULL` |  |
| `check_in_at` | string | timestamp with time zone | nullable |  |
| `break_start_at` | string | timestamp with time zone | nullable |  |
| `break_end_at` | string | timestamp with time zone | nullable |  |
| `check_out_at` | string | timestamp with time zone | nullable |  |
| `working_minutes` | integer | integer | nullable | Computed on check-out. |
| `break_minutes` | integer | integer | nullable | Computed on break resume. |
| `is_late` | boolean | boolean | `NOT NULL` | True if late check-in. |
| `is_early_departure` | boolean | boolean | `NOT NULL` | True if checked out early. |
| `attendance_status` | string | text | `NOT NULL` | Not Started, Checked In, On Break, Working, Checked Out, Absent, Leave, Holiday. |
| `is_correction` | boolean | boolean | `NOT NULL` | True if this is an adjustment record. |
| `correction_of` | string | uuid | nullable | References parent original `attendance.attendance_id`. |
| `correction_reason` | string | text | nullable | Reason explanation text. |
| `corrected_by` | string | uuid | nullable | Manager employee ID. |
| `remarks` | string | text | nullable |  |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `attendance_id`, `employee_id`, `attendance_date`, `is_late`, `is_early_departure`, `attendance_status`, `is_correction`, `created_at`

---

## Table: `availability` {#table-availability}

| Column | Data Type | Format | Nullable | Notes |
|--------|-----------|--------|----------|-------|
| `availability_id` | string | uuid | `NOT NULL` | This is a Primary Key.<pk/> |
| `employee_id` | string | uuid | `NOT NULL` | Foreign Key to `employee.employee_id`. |
| `availability_type` | string | text | `NOT NULL` | Recurring, Exception. |
| `day_of_week` | string | text | nullable | Required when recurring weekly block. |
| `exception_date` | string | date | nullable | Required when exception calendar override date. |
| `start_time` | string | time | `NOT NULL` | Work start time. |
| `end_time` | string | time | `NOT NULL` | Work end time. |
| `is_available` | boolean | boolean | `NOT NULL` | Availability state. |
| `notes` | string | text | nullable |  |
| `status` | string | text | `NOT NULL` | Active, Archived. |
| `created_at` | string | timestamp with time zone | `NOT NULL` |  |
| `created_by` | string | uuid | nullable |  |
| `updated_at` | string | timestamp with time zone | `NOT NULL` |  |
| `updated_by` | string | uuid | nullable |  |

**Primary / NOT NULL columns:** `availability_id`, `employee_id`, `availability_type`, `start_time`, `end_time`, `is_available`, `status`, `created_at`, `updated_at`

---

## PostgREST API Routes

| Route | Methods |
|-------|---------|
| `/` | GET |
| `/admission` | GET, POST, DELETE, PATCH |
| `/demo` | GET, POST, DELETE, PATCH |
| `/lead` | GET, POST, DELETE, PATCH |
| `/master_currency` | GET, POST, DELETE, PATCH |
| `/master_grade` | GET, POST, DELETE, PATCH |
| `/master_language` | GET, POST, DELETE, PATCH |
| `/master_lead_source` | GET, POST, DELETE, PATCH |
| `/master_payment_method` | GET, POST, DELETE, PATCH |
| `/master_subject` | GET, POST, DELETE, PATCH |
| `/master_syllabus` | GET, POST, DELETE, PATCH |
| `/parent` | GET, POST, DELETE, PATCH |
| `/payment` | GET, POST, DELETE, PATCH |
| `/rpc/rls_auto_enable` | POST |
| `/student` | GET, POST, DELETE, PATCH |
| `/employee` | GET, POST, DELETE, PATCH |
| `/user_account` | GET, POST, DELETE, PATCH |
| `/employment_assignment` | GET, POST, DELETE, PATCH |
| `/reporting_relationship` | GET, POST, DELETE, PATCH |
| `/department` | GET, POST, DELETE, PATCH |
| `/designation` | GET, POST, DELETE, PATCH |
| `/role` | GET, POST, DELETE, PATCH |
| `/permission` | GET, POST, DELETE, PATCH |
| `/employee_role` | GET, POST, DELETE, PATCH |
| `/role_permission` | GET, POST, DELETE, PATCH |
| `/working_schedule` | GET, POST, DELETE, PATCH |
| `/attendance_policy` | GET, POST, DELETE, PATCH |
| `/attendance` | GET, POST, DELETE, PATCH |
| `/availability` | GET, POST, DELETE, PATCH |
