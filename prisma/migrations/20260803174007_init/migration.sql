-- CreateTable
CREATE TABLE "grade" (
    "grade_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "grade_name" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "grade_pkey" PRIMARY KEY ("grade_id")
);

-- CreateTable
CREATE TABLE "syllabus" (
    "syllabus_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "syllabus_name" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "syllabus_pkey" PRIMARY KEY ("syllabus_id")
);

-- CreateTable
CREATE TABLE "master_currency" (
    "currency_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "currency_name" TEXT,
    "display_order" INTEGER,
    "status" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_currency_pkey" PRIMARY KEY ("currency_id")
);

-- CreateTable
CREATE TABLE "master_grade" (
    "grade_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "grade_name" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_grade_pkey" PRIMARY KEY ("grade_id")
);

-- CreateTable
CREATE TABLE "master_language" (
    "language_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "language_name" TEXT NOT NULL,
    "display_order" INTEGER,
    "status" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_language_pkey" PRIMARY KEY ("language_id")
);

-- CreateTable
CREATE TABLE "master_lead_source" (
    "lead_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "source_name" TEXT NOT NULL,
    "display_order" INTEGER,
    "status" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_lead_source_pkey" PRIMARY KEY ("lead_id")
);

-- CreateTable
CREATE TABLE "master_payment_method" (
    "payment_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "payment_name" TEXT NOT NULL,
    "display_order" INTEGER,
    "status" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_payment_method_pkey" PRIMARY KEY ("payment_id")
);

-- CreateTable
CREATE TABLE "master_subject" (
    "subject_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "subject_name" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_subject_pkey" PRIMARY KEY ("subject_id")
);

-- CreateTable
CREATE TABLE "master_syllabus" (
    "syllabus_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "syllabus_name" TEXT NOT NULL,
    "display_order" INTEGER,
    "status" TEXT,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "master_syllabus_pkey" PRIMARY KEY ("syllabus_id")
);

-- CreateTable
CREATE TABLE "employee" (
    "employee_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_no" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "address" TEXT,
    "dob" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "employee_pkey" PRIMARY KEY ("employee_id")
);

-- CreateTable
CREATE TABLE "user_account" (
    "user_account_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "user_id" UUID,
    "username" TEXT NOT NULL,
    "password_hash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "user_account_pkey" PRIMARY KEY ("user_account_id")
);

-- CreateTable
CREATE TABLE "department" (
    "department_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "code" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "department_pkey" PRIMARY KEY ("department_id")
);

-- CreateTable
CREATE TABLE "designation" (
    "designation_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "designation_pkey" PRIMARY KEY ("designation_id")
);

-- CreateTable
CREATE TABLE "employment_assignment" (
    "employment_assignment_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "department_id" UUID,
    "designation_id" UUID,
    "reporting_manager_id" UUID,
    "working_schedule_id" UUID,
    "attendance_policy_id" UUID,
    "employment_status" TEXT NOT NULL DEFAULT 'Active',
    "employment_type" TEXT NOT NULL,
    "effective_date" TEXT NOT NULL,
    "end_date" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "employment_assignment_pkey" PRIMARY KEY ("employment_assignment_id")
);

-- CreateTable
CREATE TABLE "reporting_relationship" (
    "reporting_relationship_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "manager_id" UUID,
    "effective_date" TEXT NOT NULL,
    "end_date" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "reporting_relationship_pkey" PRIMARY KEY ("reporting_relationship_id")
);

-- CreateTable
CREATE TABLE "role" (
    "role_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "role_pkey" PRIMARY KEY ("role_id")
);

-- CreateTable
CREATE TABLE "employee_role" (
    "employee_role_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "employee_role_pkey" PRIMARY KEY ("employee_role_id")
);

-- CreateTable
CREATE TABLE "permission" (
    "permission_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("permission_id")
);

-- CreateTable
CREATE TABLE "role_permission" (
    "role_permission_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "scope" TEXT NOT NULL DEFAULT 'Own',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permission_pkey" PRIMARY KEY ("role_permission_id")
);

-- CreateTable
CREATE TABLE "working_schedule" (
    "working_schedule_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "schedule_type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "working_schedule_pkey" PRIMARY KEY ("working_schedule_id")
);

-- CreateTable
CREATE TABLE "attendance_policy" (
    "attendance_policy_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "policy_type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "attendance_policy_pkey" PRIMARY KEY ("attendance_policy_id")
);

-- CreateTable
CREATE TABLE "attendance" (
    "attendance_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "policy_id" UUID,
    "work_date" TEXT NOT NULL,
    "check_in_at" TIMESTAMPTZ(6),
    "check_out_at" TIMESTAMPTZ(6),
    "working_minutes" INTEGER,
    "break_minutes" INTEGER,
    "attendance_status" TEXT NOT NULL DEFAULT 'Absent',
    "corrected_by" UUID,
    "remarks" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_pkey" PRIMARY KEY ("attendance_id")
);

-- CreateTable
CREATE TABLE "availability" (
    "availability_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "availability_date" TEXT NOT NULL,
    "availability_type" TEXT NOT NULL,
    "start_time" TEXT,
    "end_time" TEXT,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "approved_by" UUID,
    "approved_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "availability_pkey" PRIMARY KEY ("availability_id")
);

-- CreateTable
CREATE TABLE "parent" (
    "parent_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "parent_no" TEXT NOT NULL,
    "parent_name" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "whatsapp_number" TEXT,
    "email" TEXT,
    "country" TEXT NOT NULL,
    "city" TEXT,
    "language_id" UUID,
    "preferred_contact_method" TEXT NOT NULL,
    "remarks" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "parent_pkey" PRIMARY KEY ("parent_id")
);

-- CreateTable
CREATE TABLE "lead" (
    "lead_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "lead_no" TEXT NOT NULL,
    "parent_id" UUID NOT NULL,
    "assigned_sales_id" UUID,
    "lead_source" TEXT NOT NULL,
    "marketing_campaign" TEXT,
    "qualification_status" TEXT NOT NULL,
    "lead_status" TEXT NOT NULL,
    "priority" TEXT,
    "last_contact_date" TEXT,
    "next_followup_date" TEXT,
    "first_response_at" TEXT,
    "remarks" TEXT,
    "inactive_date" TEXT,
    "reactivation_date" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "lead_pkey" PRIMARY KEY ("lead_id")
);

-- CreateTable
CREATE TABLE "student" (
    "student_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "student_no" TEXT NOT NULL,
    "parent_id" UUID NOT NULL,
    "student_name" TEXT NOT NULL,
    "grade_id" UUID,
    "syllabus_id" UUID,
    "language_id" UUID,
    "remarks" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "student_pkey" PRIMARY KEY ("student_id")
);

-- CreateTable
CREATE TABLE "demo" (
    "demo_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "demo_no" TEXT NOT NULL,
    "lead_id" UUID NOT NULL,
    "student_id" UUID NOT NULL,
    "subject" TEXT NOT NULL,
    "tutor_id" UUID,
    "coordinator_id" UUID,
    "demo_date" TEXT NOT NULL,
    "demo_time" TEXT NOT NULL,
    "meeting_link" TEXT,
    "attendance" TEXT,
    "demo_status" TEXT NOT NULL,
    "strengths" TEXT,
    "weaknesses" TEXT,
    "roadmap" TEXT,
    "recommendation" TEXT,
    "remarks" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "demo_pkey" PRIMARY KEY ("demo_id")
);

-- CreateTable
CREATE TABLE "admission" (
    "admission_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "admission_no" TEXT NOT NULL,
    "lead_id" UUID NOT NULL,
    "student_id" UUID NOT NULL,
    "sales_executive_id" UUID,
    "demo_id" UUID,
    "admission_date" TEXT NOT NULL,
    "purchased_hours" DOUBLE PRECISION NOT NULL,
    "hourly_rate" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL,
    "offer_name" TEXT,
    "discount_amount" DOUBLE PRECISION,
    "total_amount" DOUBLE PRECISION NOT NULL,
    "payment_status" TEXT NOT NULL,
    "admission_status" TEXT NOT NULL,
    "academic_handover_status" TEXT NOT NULL,
    "remarks" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "admission_pkey" PRIMARY KEY ("admission_id")
);

-- CreateTable
CREATE TABLE "payment" (
    "payment_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "payment_no" TEXT NOT NULL,
    "admission_id" UUID NOT NULL,
    "payment_date" TEXT NOT NULL,
    "payment_type" TEXT NOT NULL,
    "payment_method" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "amount_paid" DOUBLE PRECISION NOT NULL,
    "hours_added" DOUBLE PRECISION NOT NULL,
    "transaction_reference" TEXT,
    "receipt_url" TEXT,
    "payment_status" TEXT NOT NULL,
    "received_by" UUID,
    "remarks" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "payment_pkey" PRIMARY KEY ("payment_id")
);

-- CreateTable
CREATE TABLE "task_type" (
    "task_type_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "department_id" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "task_type_pkey" PRIMARY KEY ("task_type_id")
);

-- CreateTable
CREATE TABLE "task" (
    "task_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "task_type_id" UUID NOT NULL,
    "task_number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "department_id" UUID NOT NULL,
    "assigned_to" UUID NOT NULL,
    "assigned_by" UUID NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'Medium',
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "parent_task_id" UUID,
    "module" TEXT,
    "verification_required" BOOLEAN NOT NULL DEFAULT false,
    "remarks" TEXT,
    "due_date" TEXT NOT NULL,
    "completion_date" TIMESTAMPTZ(6),
    "closed_date" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "task_pkey" PRIMARY KEY ("task_id")
);

-- CreateTable
CREATE TABLE "temporary_acting_assignment" (
    "temporary_acting_assignment_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "acting_role_id" UUID NOT NULL,
    "start_date" TEXT NOT NULL,
    "end_date" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,

    CONSTRAINT "temporary_acting_assignment_pkey" PRIMARY KEY ("temporary_acting_assignment_id")
);

-- CreateTable
CREATE TABLE "history" (
    "history_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "entity_name" TEXT NOT NULL,
    "entity_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "performed_by" UUID NOT NULL,
    "department_id" UUID,
    "timestamp" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "old_values" JSONB,
    "new_values" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "remarks" TEXT,

    CONSTRAINT "history_pkey" PRIMARY KEY ("history_id")
);

-- CreateTable
CREATE TABLE "notification" (
    "notification_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'Normal',
    "related_module" TEXT NOT NULL,
    "related_entity_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID,
    "remarks" TEXT,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "notification_recipient" (
    "notification_recipient_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "notification_id" UUID NOT NULL,
    "recipient_id" UUID NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMPTZ(6),
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "archived_at" TIMESTAMPTZ(6),
    "delivered_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_recipient_pkey" PRIMARY KEY ("notification_recipient_id")
);

-- CreateTable
CREATE TABLE "org_initialization" (
    "init_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "initialized_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "initialized_by" UUID NOT NULL,
    "organization_name" TEXT NOT NULL DEFAULT 'El Score',
    "remarks" TEXT,

    CONSTRAINT "org_initialization_pkey" PRIMARY KEY ("init_id")
);

-- CreateTable
CREATE TABLE "operational_assignment" (
    "assignment_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID NOT NULL,
    "assigned_by" UUID NOT NULL,
    "assigned_to" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accepted_at" TIMESTAMPTZ(6),
    "rejected_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "cancelled_at" TIMESTAMPTZ(6),
    "escalated_at" TIMESTAMPTZ(6),
    "status" TEXT NOT NULL DEFAULT 'Assigned',
    "priority" TEXT NOT NULL DEFAULT 'Normal',
    "sla_due_at" TIMESTAMPTZ(6),
    "reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_assignment_pkey" PRIMARY KEY ("assignment_id")
);

-- CreateTable
CREATE TABLE "operational_ownership" (
    "ownership_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "ownership_type" TEXT NOT NULL DEFAULT 'Direct',
    "assigned_by" UUID,
    "start_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_date" TIMESTAMPTZ(6),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_ownership_pkey" PRIMARY KEY ("ownership_id")
);

-- CreateTable
CREATE TABLE "operational_automation_rule" (
    "rule_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trigger_event" TEXT NOT NULL,
    "condition_json" JSONB,
    "action_type" TEXT NOT NULL,
    "action_config" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_automation_rule_pkey" PRIMARY KEY ("rule_id")
);

-- CreateTable
CREATE TABLE "operational_automation_log" (
    "log_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "rule_id" UUID,
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "error_message" TEXT,
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "max_retries" INTEGER NOT NULL DEFAULT 3,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_automation_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "operational_approval" (
    "approval_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID NOT NULL,
    "submitted_by" UUID NOT NULL,
    "current_approver_id" UUID,
    "current_level" INTEGER NOT NULL DEFAULT 1,
    "max_levels" INTEGER NOT NULL DEFAULT 1,
    "approval_chain" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Submitted',
    "remarks" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_approval_pkey" PRIMARY KEY ("approval_id")
);

-- CreateTable
CREATE TABLE "operational_approval_history" (
    "approval_history_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "approval_id" UUID NOT NULL,
    "level" INTEGER NOT NULL,
    "approver_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "remarks" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_approval_history_pkey" PRIMARY KEY ("approval_history_id")
);

-- CreateTable
CREATE TABLE "operational_escalation_rule" (
    "rule_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "entity_type" TEXT NOT NULL,
    "trigger_status" TEXT NOT NULL,
    "timeout_minutes" INTEGER NOT NULL,
    "escalate_to_role" TEXT,
    "escalate_to_manager_depth" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_escalation_rule_pkey" PRIMARY KEY ("rule_id")
);

-- CreateTable
CREATE TABLE "business_calendar" (
    "calendar_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "working_days" TEXT[],
    "office_start_time" TIME(6) NOT NULL,
    "office_end_time" TIME(6) NOT NULL,
    "time_zone" TEXT NOT NULL DEFAULT 'UTC',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "business_calendar_pkey" PRIMARY KEY ("calendar_id")
);

-- CreateTable
CREATE TABLE "business_holiday" (
    "holiday_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "holiday_date" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "business_holiday_pkey" PRIMARY KEY ("holiday_id")
);

-- CreateTable
CREATE TABLE "daily_objective" (
    "objective_id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "employee_id" UUID NOT NULL,
    "work_date" TEXT NOT NULL,
    "objectives" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_objective_pkey" PRIMARY KEY ("objective_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "employee_employee_no_key" ON "employee"("employee_no");

-- CreateIndex
CREATE UNIQUE INDEX "employee_email_key" ON "employee"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_account_username_key" ON "user_account"("username");

-- CreateIndex
CREATE UNIQUE INDEX "department_name_key" ON "department"("name");

-- CreateIndex
CREATE UNIQUE INDEX "department_code_key" ON "department"("code");

-- CreateIndex
CREATE UNIQUE INDEX "designation_name_key" ON "designation"("name");

-- CreateIndex
CREATE UNIQUE INDEX "role_name_key" ON "role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "permission_code_key" ON "permission"("code");

-- CreateIndex
CREATE UNIQUE INDEX "role_permission_role_id_permission_id_key" ON "role_permission"("role_id", "permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "parent_parent_no_key" ON "parent"("parent_no");

-- CreateIndex
CREATE UNIQUE INDEX "lead_lead_no_key" ON "lead"("lead_no");

-- CreateIndex
CREATE UNIQUE INDEX "student_student_no_key" ON "student"("student_no");

-- CreateIndex
CREATE UNIQUE INDEX "demo_demo_no_key" ON "demo"("demo_no");

-- CreateIndex
CREATE UNIQUE INDEX "admission_admission_no_key" ON "admission"("admission_no");

-- CreateIndex
CREATE UNIQUE INDEX "payment_payment_no_key" ON "payment"("payment_no");

-- CreateIndex
CREATE UNIQUE INDEX "task_type_name_department_id_key" ON "task_type"("name", "department_id");

-- CreateIndex
CREATE UNIQUE INDEX "task_task_number_key" ON "task"("task_number");

-- CreateIndex
CREATE UNIQUE INDEX "notification_recipient_notification_id_recipient_id_key" ON "notification_recipient"("notification_id", "recipient_id");

-- CreateIndex
CREATE UNIQUE INDEX "business_holiday_holiday_date_key" ON "business_holiday"("holiday_date");

-- CreateIndex
CREATE UNIQUE INDEX "daily_objective_employee_id_work_date_key" ON "daily_objective"("employee_id", "work_date");

-- AddForeignKey
ALTER TABLE "user_account" ADD CONSTRAINT "user_account_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employment_assignment" ADD CONSTRAINT "employment_assignment_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employment_assignment" ADD CONSTRAINT "employment_assignment_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "department"("department_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employment_assignment" ADD CONSTRAINT "employment_assignment_designation_id_fkey" FOREIGN KEY ("designation_id") REFERENCES "designation"("designation_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reporting_relationship" ADD CONSTRAINT "reporting_relationship_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reporting_relationship" ADD CONSTRAINT "reporting_relationship_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_role" ADD CONSTRAINT "employee_role_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_role" ADD CONSTRAINT "employee_role_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("role_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("role_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permission"("permission_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "attendance_policy"("attendance_policy_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "availability" ADD CONSTRAINT "availability_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead" ADD CONSTRAINT "lead_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parent"("parent_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student" ADD CONSTRAINT "student_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parent"("parent_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student" ADD CONSTRAINT "student_grade_id_fkey" FOREIGN KEY ("grade_id") REFERENCES "grade"("grade_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student" ADD CONSTRAINT "student_syllabus_id_fkey" FOREIGN KEY ("syllabus_id") REFERENCES "syllabus"("syllabus_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo" ADD CONSTRAINT "demo_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "lead"("lead_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo" ADD CONSTRAINT "demo_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "student"("student_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission" ADD CONSTRAINT "admission_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "lead"("lead_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admission" ADD CONSTRAINT "admission_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "student"("student_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_admission_id_fkey" FOREIGN KEY ("admission_id") REFERENCES "admission"("admission_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_type" ADD CONSTRAINT "task_type_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "department"("department_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_type" ADD CONSTRAINT "task_type_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_type" ADD CONSTRAINT "task_type_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task" ADD CONSTRAINT "task_task_type_id_fkey" FOREIGN KEY ("task_type_id") REFERENCES "task_type"("task_type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task" ADD CONSTRAINT "task_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "department"("department_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task" ADD CONSTRAINT "task_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task" ADD CONSTRAINT "task_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task" ADD CONSTRAINT "task_parent_task_id_fkey" FOREIGN KEY ("parent_task_id") REFERENCES "task"("task_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "temporary_acting_assignment" ADD CONSTRAINT "temporary_acting_assignment_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "temporary_acting_assignment" ADD CONSTRAINT "temporary_acting_assignment_acting_role_id_fkey" FOREIGN KEY ("acting_role_id") REFERENCES "role"("role_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "history" ADD CONSTRAINT "history_performed_by_fkey" FOREIGN KEY ("performed_by") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "history" ADD CONSTRAINT "history_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "department"("department_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_recipient" ADD CONSTRAINT "notification_recipient_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notification"("notification_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_recipient" ADD CONSTRAINT "notification_recipient_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "org_initialization" ADD CONSTRAINT "org_initialization_initialized_by_fkey" FOREIGN KEY ("initialized_by") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_assignment" ADD CONSTRAINT "operational_assignment_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_assignment" ADD CONSTRAINT "operational_assignment_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_ownership" ADD CONSTRAINT "operational_ownership_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_ownership" ADD CONSTRAINT "operational_ownership_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_automation_log" ADD CONSTRAINT "operational_automation_log_rule_id_fkey" FOREIGN KEY ("rule_id") REFERENCES "operational_automation_rule"("rule_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_approval" ADD CONSTRAINT "operational_approval_submitted_by_fkey" FOREIGN KEY ("submitted_by") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_approval" ADD CONSTRAINT "operational_approval_current_approver_id_fkey" FOREIGN KEY ("current_approver_id") REFERENCES "employee"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_approval_history" ADD CONSTRAINT "operational_approval_history_approval_id_fkey" FOREIGN KEY ("approval_id") REFERENCES "operational_approval"("approval_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_approval_history" ADD CONSTRAINT "operational_approval_history_approver_id_fkey" FOREIGN KEY ("approver_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_objective" ADD CONSTRAINT "daily_objective_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employee"("employee_id") ON DELETE RESTRICT ON UPDATE CASCADE;
