export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      grade: {
        Row: {
          grade_id: string
          grade_name: string
          display_order: number
          created_at: string
        }
        Insert: {
          grade_id?: string
          grade_name: string
          display_order?: number
          created_at?: string
        }
        Update: {
          grade_id?: string
          grade_name?: string
          display_order?: number
          created_at?: string
        }
        Relationships: []
      }
      syllabus: {
        Row: {
          syllabus_id: string
          syllabus_name: string
          display_order: number
          created_at: string
        }
        Insert: {
          syllabus_id?: string
          syllabus_name: string
          display_order?: number
          created_at?: string
        }
        Update: {
          syllabus_id?: string
          syllabus_name?: string
          display_order?: number
          created_at?: string
        }
        Relationships: []
      }
      admission: {

        Row: {
          admission_id: string
          admission_no: string
          lead_id: string
          student_id: string
          sales_executive_id: string | null
          demo_id: string | null
          admission_date: string
          purchased_hours: number
          hourly_rate: number
          currency: string
          offer_name: string | null
          discount_amount: number | null
          total_amount: number
          payment_status: string
          admission_status: string
          academic_handover_status: string
          remarks: string | null
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          admission_id?: string
          admission_no: string
          lead_id: string
          student_id: string
          sales_executive_id?: string | null
          demo_id?: string | null
          admission_date: string
          purchased_hours: number
          hourly_rate: number
          currency: string
          offer_name?: string | null
          discount_amount?: number | null
          total_amount: number
          payment_status: string
          admission_status: string
          academic_handover_status: string
          remarks?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          admission_id?: string
          admission_no?: string
          lead_id?: string
          student_id?: string
          sales_executive_id?: string | null
          demo_id?: string | null
          admission_date?: string
          purchased_hours?: number
          hourly_rate?: number
          currency?: string
          offer_name?: string | null
          discount_amount?: number | null
          total_amount?: number
          payment_status?: string
          admission_status?: string
          academic_handover_status?: string
          remarks?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      demo: {
        Row: {
          demo_id: string
          demo_no: string
          lead_id: string
          student_id: string
          subject: string
          tutor_id: string | null
          coordinator_id: string | null
          demo_date: string
          demo_time: string
          meeting_link: string | null
          attendance: string | null
          demo_status: string
          strengths: string | null
          weaknesses: string | null
          roadmap: string | null
          recommendation: string | null
          remarks: string | null
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          demo_id?: string
          demo_no: string
          lead_id: string
          student_id: string
          subject: string
          tutor_id?: string | null
          coordinator_id?: string | null
          demo_date: string
          demo_time: string
          meeting_link?: string | null
          attendance?: string | null
          demo_status: string
          strengths?: string | null
          weaknesses?: string | null
          roadmap?: string | null
          recommendation?: string | null
          remarks?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          demo_id?: string
          demo_no?: string
          lead_id?: string
          student_id?: string
          subject?: string
          tutor_id?: string | null
          coordinator_id?: string | null
          demo_date?: string
          demo_time?: string
          meeting_link?: string | null
          attendance?: string | null
          demo_status?: string
          strengths?: string | null
          weaknesses?: string | null
          roadmap?: string | null
          recommendation?: string | null
          remarks?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      lead: {
        Row: {
          lead_id: string
          lead_no: string
          parent_id: string
          assigned_sales_id: string | null
          lead_source: string
          marketing_campaign: string | null
          qualification_status: string
          lead_status: string
          priority: string | null
          last_contact_date: string | null
          next_followup_date: string | null
          first_response_at: string | null
          remarks: string | null
          inactive_date: string | null
          reactivation_date: string | null
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          lead_id?: string
          lead_no: string
          parent_id: string
          assigned_sales_id?: string | null
          lead_source: string
          marketing_campaign?: string | null
          qualification_status: string
          lead_status: string
          priority?: string | null
          last_contact_date?: string | null
          next_followup_date?: string | null
          first_response_at?: string | null
          remarks?: string | null
          inactive_date?: string | null
          reactivation_date?: string | null
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          lead_id?: string
          lead_no?: string
          parent_id?: string
          assigned_sales_id?: string | null
          lead_source?: string
          marketing_campaign?: string | null
          qualification_status?: string
          lead_status?: string
          priority?: string | null
          last_contact_date?: string | null
          next_followup_date?: string | null
          first_response_at?: string | null
          remarks?: string | null
          inactive_date?: string | null
          reactivation_date?: string | null
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      master_currency: {
        Row: {
          currency_id: string
          currency_name: string | null
          display_order: number | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          currency_id?: string
          currency_name?: string | null
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          currency_id?: string
          currency_name?: string | null
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      master_grade: {
        Row: {
          grade_id: string
          grade_name: string
          display_order: number
          status: string
          created_at: string
        }
        Insert: {
          grade_id?: string
          grade_name: string
          display_order: number
          status: string
          created_at?: string
        }
        Update: {
          grade_id?: string
          grade_name?: string
          display_order?: number
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      master_language: {
        Row: {
          language_id: string
          language_name: string
          display_order: number | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          language_id?: string
          language_name: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          language_id?: string
          language_name?: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      master_lead_source: {
        Row: {
          lead_id: string
          source_name: string
          display_order: number | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          lead_id?: string
          source_name: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          lead_id?: string
          source_name?: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      master_payment_method: {
        Row: {
          payment_id: string
          payment_name: string
          display_order: number | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          payment_id?: string
          payment_name: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          payment_id?: string
          payment_name?: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      master_subject: {
        Row: {
          subject_id: string
          subject_name: string
          display_order: number
          status: string
          created_at: string | null
        }
        Insert: {
          subject_id?: string
          subject_name: string
          display_order: number
          status: string
          created_at?: string | null
        }
        Update: {
          subject_id?: string
          subject_name?: string
          display_order?: number
          status?: string
          created_at?: string | null
        }
        Relationships: []
      }
      master_syllabus: {
        Row: {
          syllabus_id: string
          syllabus_name: string
          display_order: number | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          syllabus_id?: string
          syllabus_name: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          syllabus_id?: string
          syllabus_name?: string
          display_order?: number | null
          status?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      parent: {
        Row: {
          parent_id: string
          parent_no: string
          parent_name: string
          phone_number: string
          whatsapp_number: string | null
          email: string | null
          country: string
          city: string | null
          language_id: string | null
          preferred_contact_method: string
          remarks: string | null
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          parent_id?: string
          parent_no: string
          parent_name: string
          phone_number: string
          whatsapp_number?: string | null
          email?: string | null
          country: string
          city?: string | null
          language_id?: string | null
          preferred_contact_method: string
          remarks?: string | null
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          parent_id?: string
          parent_no?: string
          parent_name?: string
          phone_number?: string
          whatsapp_number?: string | null
          email?: string | null
          country?: string
          city?: string | null
          language_id?: string | null
          preferred_contact_method?: string
          remarks?: string | null
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payment: {
        Row: {
          payment_id: string
          payment_no: string
          admission_id: string
          payment_date: string
          payment_type: string
          payment_method: string
          currency: string
          amount_paid: number
          hours_added: number
          transaction_reference: string | null
          receipt_url: string | null
          payment_status: string
          received_by: string | null
          remarks: string | null
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          payment_id?: string
          payment_no: string
          admission_id: string
          payment_date: string
          payment_type: string
          payment_method: string
          currency: string
          amount_paid: number
          hours_added: number
          transaction_reference?: string | null
          receipt_url?: string | null
          payment_status: string
          received_by?: string | null
          remarks?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          payment_id?: string
          payment_no?: string
          admission_id?: string
          payment_date?: string
          payment_type?: string
          payment_method?: string
          currency?: string
          amount_paid?: number
          hours_added?: number
          transaction_reference?: string | null
          receipt_url?: string | null
          payment_status?: string
          received_by?: string | null
          remarks?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      student: {
        Row: {
          student_id: string
          student_no: string
          parent_id: string
          student_name: string
          grade_id: string | null
          syllabus_id: string | null
          language_id: string | null
          remarks: string | null
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          student_id?: string
          student_no: string
          parent_id: string
          student_name: string
          grade_id?: string | null
          syllabus_id?: string | null
          language_id?: string | null
          remarks?: string | null
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          student_id?: string
          student_no?: string
          parent_id?: string
          student_name?: string
          grade_id?: string | null
          syllabus_id?: string | null
          language_id?: string | null
          remarks?: string | null
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      org_initialization: {
        Row: {
          init_id: string
          initialized_at: string
          initialized_by: string
          organization_name: string
          remarks: string | null
        }
        Insert: {
          init_id?: string
          initialized_at?: string
          initialized_by: string
          organization_name?: string
          remarks?: string | null
        }
        Update: {
          init_id?: string
          initialized_at?: string
          initialized_by?: string
          organization_name?: string
          remarks?: string | null
        }
        Relationships: []
      }
      employee: {
        Row: {
          employee_id: string
          employee_no: string
          first_name: string
          last_name: string
          email: string
          phone_number: string
          address: string | null
          dob: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          employee_id?: string
          employee_no?: string
          first_name: string
          last_name: string
          email: string
          phone_number: string
          address?: string | null
          dob: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          employee_id?: string
          employee_no?: string
          first_name?: string
          last_name?: string
          email?: string
          phone_number?: string
          address?: string | null
          dob?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      user_account: {
        Row: {
          user_account_id: string
          employee_id: string
          user_id: string | null
          username: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          user_account_id?: string
          employee_id: string
          user_id?: string | null
          username: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          user_account_id?: string
          employee_id?: string
          user_id?: string | null
          username?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      employment_assignment: {
        Row: {
          employment_assignment_id: string
          employee_id: string
          department_id: string | null
          designation_id: string | null
          reporting_manager_id: string | null
          working_schedule_id: string | null
          attendance_policy_id: string | null
          employment_status: string
          employment_type: string
          effective_date: string
          end_date: string | null
          is_active: boolean
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          employment_assignment_id?: string
          employee_id: string
          department_id?: string | null
          designation_id?: string | null
          reporting_manager_id?: string | null
          working_schedule_id?: string | null
          attendance_policy_id?: string | null
          employment_status?: string
          employment_type: string
          effective_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          employment_assignment_id?: string
          employee_id?: string
          department_id?: string | null
          designation_id?: string | null
          reporting_manager_id?: string | null
          working_schedule_id?: string | null
          attendance_policy_id?: string | null
          employment_status?: string
          employment_type?: string
          effective_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      reporting_relationship: {
        Row: {
          reporting_relationship_id: string
          employee_id: string
          manager_id: string | null
          effective_date: string
          end_date: string | null
          is_active: boolean
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          reporting_relationship_id?: string
          employee_id: string
          manager_id?: string | null
          effective_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          reporting_relationship_id?: string
          employee_id?: string
          manager_id?: string | null
          effective_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      department: {
        Row: {
          department_id: string
          name: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          department_id?: string
          name: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          department_id?: string
          name?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      designation: {
        Row: {
          designation_id: string
          name: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          designation_id?: string
          name: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          designation_id?: string
          name?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      role: {
        Row: {
          role_id: string
          name: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          role_id?: string
          name: string
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          role_id?: string
          name?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      permission: {
        Row: {
          permission_id: string
          name: string
          code: string
          category: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          permission_id?: string
          name: string
          code: string
          category: string
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          permission_id?: string
          name?: string
          code?: string
          category?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      employee_role: {
        Row: {
          employee_role_id: string
          employee_id: string
          role_id: string
          is_primary: boolean
          created_at: string
          created_by: string | null
        }
        Insert: {
          employee_role_id?: string
          employee_id: string
          role_id: string
          is_primary: boolean
          created_at?: string
          created_by?: string | null
        }
        Update: {
          employee_role_id?: string
          employee_id?: string
          role_id?: string
          is_primary?: boolean
          created_at?: string
          created_by?: string | null
        }
        Relationships: []
      }
      role_permission: {
        Row: {
          role_permission_id: string
          role_id: string
          permission_id: string
          scope: string
          created_at: string
          created_by: string | null
        }
        Insert: {
          role_permission_id?: string
          role_id: string
          permission_id: string
          scope: string
          created_at?: string
          created_by?: string | null
        }
        Update: {
          role_permission_id?: string
          role_id?: string
          permission_id?: string
          scope?: string
          created_at?: string
          created_by?: string | null
        }
        Relationships: []
      }
      working_schedule: {
        Row: {
          working_schedule_id: string
          name: string
          working_days: string[]
          start_time: string
          end_time: string
          break_duration_minutes: number
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          working_schedule_id?: string
          name: string
          working_days: string[]
          start_time: string
          end_time: string
          break_duration_minutes: number
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          working_schedule_id?: string
          name?: string
          working_days?: string[]
          start_time?: string
          end_time?: string
          break_duration_minutes?: number
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      attendance_policy: {
        Row: {
          attendance_policy_id: string
          name: string
          attendance_requirement: string
          description: string | null
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          attendance_policy_id?: string
          name: string
          attendance_requirement: string
          description?: string | null
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attendance_policy_id?: string
          name?: string
          attendance_requirement?: string
          description?: string | null
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      attendance: {
        Row: {
          attendance_id: string
          employee_id: string
          attendance_date: string
          check_in_at: string | null
          break_start_at: string | null
          break_end_at: string | null
          check_out_at: string | null
          working_minutes: number | null
          break_minutes: number | null
          is_late: boolean
          is_early_departure: boolean
          attendance_status: string
          is_correction: boolean
          correction_of: string | null
          correction_reason: string | null
          corrected_by: string | null
          remarks: string | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          attendance_id?: string
          employee_id: string
          attendance_date: string
          check_in_at?: string | null
          break_start_at?: string | null
          break_end_at?: string | null
          check_out_at?: string | null
          working_minutes?: number | null
          break_minutes?: number | null
          is_late: boolean
          is_early_departure: boolean
          attendance_status: string
          is_correction: boolean
          correction_of?: string | null
          correction_reason?: string | null
          corrected_by?: string | null
          remarks?: string | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          attendance_id?: string
          employee_id?: string
          attendance_date?: string
          check_in_at?: string | null
          break_start_at?: string | null
          break_end_at?: string | null
          check_out_at?: string | null
          working_minutes?: number | null
          break_minutes?: number | null
          is_late?: boolean
          is_early_departure?: boolean
          attendance_status?: string
          is_correction?: boolean
          correction_of?: string | null
          correction_reason?: string | null
          corrected_by?: string | null
          remarks?: string | null
          created_at?: string
          created_by?: string | null
        }
        Relationships: []
      }
      availability: {
        Row: {
          availability_id: string
          employee_id: string
          availability_type: string
          day_of_week: string | null
          exception_date: string | null
          start_time: string
          end_time: string
          is_available: boolean
          notes: string | null
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          availability_id?: string
          employee_id: string
          availability_type: string
          day_of_week?: string | null
          exception_date?: string | null
          start_time: string
          end_time: string
          is_available: boolean
          notes?: string | null
          status: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          availability_id?: string
          employee_id?: string
          availability_type?: string
          day_of_week?: string | null
          exception_date?: string | null
          start_time?: string
          end_time?: string
          is_available?: boolean
          notes?: string | null
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      temporary_acting_assignment: {
        Row: {
          temporary_acting_assignment_id: string
          employee_id: string
          acting_role_id: string
          start_date: string
          end_date: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          temporary_acting_assignment_id?: string
          employee_id: string
          acting_role_id: string
          start_date: string
          end_date: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          temporary_acting_assignment_id?: string
          employee_id?: string
          acting_role_id?: string
          start_date?: string
          end_date?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      task: {
        Row: {
          task_id: string
          task_type_id: string
          task_number: string
          title: string
          description: string | null
          department_id: string
          assigned_to: string
          assigned_by: string
          priority: string
          status: string
          parent_task_id: string | null
          module: string | null
          verification_required: boolean
          remarks: string | null
          due_date: string
          completion_date: string | null
          closed_date: string | null
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          task_id?: string
          task_type_id: string
          task_number?: string
          title: string
          description?: string | null
          department_id: string
          assigned_to: string
          assigned_by: string
          priority: string
          status: string
          parent_task_id?: string | null
          module?: string | null
          verification_required: boolean
          remarks?: string | null
          due_date: string
          completion_date?: string | null
          closed_date?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          task_id?: string
          task_type_id?: string
          task_number?: string
          title?: string
          description?: string | null
          department_id?: string
          assigned_to?: string
          assigned_by?: string
          priority?: string
          status?: string
          parent_task_id?: string | null
          module?: string | null
          verification_required?: boolean
          remarks?: string | null
          due_date?: string
          completion_date?: string | null
          closed_date?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      task_type: {
        Row: {
          task_type_id: string
          name: string
          department_id: string
          status: string
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          task_type_id?: string
          name: string
          department_id: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          task_type_id?: string
          name?: string
          department_id?: string
          status?: string
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      history: {
        Row: {
          history_id: string
          entity_name: string
          entity_id: string
          action: string
          performed_by: string
          department_id: string | null
          timestamp: string
          old_values: Json | null
          new_values: Json | null
          ip_address: string | null
          user_agent: string | null
          remarks: string | null
        }
        Insert: {
          history_id?: string
          entity_name: string
          entity_id: string
          action: string
          performed_by: string
          department_id?: string | null
          timestamp?: string
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          remarks?: string | null
        }
        Update: {
          history_id?: string
          entity_name?: string
          entity_id?: string
          action?: string
          performed_by?: string
          department_id?: string | null
          timestamp?: string
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          remarks?: string | null
        }
        Relationships: []
      }
      notification: {
        Row: {
          notification_id: string
          title: string
          message: string
          category: string
          priority: string
          related_module: string
          related_entity_id: string | null
          created_at: string
          created_by: string | null
          updated_at: string
          updated_by: string | null
          remarks: string | null
        }
        Insert: {
          notification_id?: string
          title: string
          message: string
          category: string
          priority?: string
          related_module: string
          related_entity_id?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
          remarks?: string | null
        }
        Update: {
          notification_id?: string
          title?: string
          message?: string
          category?: string
          priority?: string
          related_module?: string
          related_entity_id?: string | null
          created_at?: string
          created_by?: string | null
          updated_at?: string
          updated_by?: string | null
          remarks?: string | null
        }
        Relationships: []
      }
      notification_recipient: {
        Row: {
          notification_recipient_id: string
          notification_id: string
          recipient_id: string
          is_read: boolean
          read_at: string | null
          is_archived: boolean
          archived_at: string | null
          delivered_at: string
        }
        Insert: {
          notification_recipient_id?: string
          notification_id: string
          recipient_id: string
          is_read?: boolean
          read_at?: string | null
          is_archived?: boolean
          archived_at?: string | null
          delivered_at?: string
        }
        Update: {
          notification_recipient_id?: string
          notification_id?: string
          recipient_id?: string
          is_read?: boolean
          read_at?: string | null
          is_archived?: boolean
          archived_at?: string | null
          delivered_at?: string
        }
        Relationships: []
      }
      operational_assignment: {
        Row: {
          assignment_id: string
          entity_type: string
          entity_id: string
          assigned_by: string
          assigned_to: string
          assigned_at: string
          accepted_at: string | null
          rejected_at: string | null
          completed_at: string | null
          cancelled_at: string | null
          escalated_at: string | null
          status: string
          priority: string
          sla_due_at: string | null
          reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          assignment_id?: string
          entity_type: string
          entity_id: string
          assigned_by: string
          assigned_to: string
          assigned_at?: string
          accepted_at?: string | null
          rejected_at?: string | null
          completed_at?: string | null
          cancelled_at?: string | null
          escalated_at?: string | null
          status?: string
          priority?: string
          sla_due_at?: string | null
          reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          assignment_id?: string
          entity_type?: string
          entity_id?: string
          assigned_by?: string
          assigned_to?: string
          assigned_at?: string
          accepted_at?: string | null
          rejected_at?: string | null
          completed_at?: string | null
          cancelled_at?: string | null
          escalated_at?: string | null
          status?: string
          priority?: string
          sla_due_at?: string | null
          reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      operational_ownership: {
        Row: {
          ownership_id: string
          entity_type: string
          entity_id: string
          owner_id: string
          ownership_type: string
          assigned_by: string | null
          start_date: string
          end_date: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          ownership_id?: string
          entity_type: string
          entity_id: string
          owner_id: string
          ownership_type?: string
          assigned_by?: string | null
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          ownership_id?: string
          entity_type?: string
          entity_id?: string
          owner_id?: string
          ownership_type?: string
          assigned_by?: string | null
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      operational_automation_rule: {
        Row: {
          rule_id: string
          trigger_event: string
          condition_json: Json | null
          action_type: string
          action_config: Json | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          rule_id?: string
          trigger_event: string
          condition_json?: Json | null
          action_type: string
          action_config?: Json | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          rule_id?: string
          trigger_event?: string
          condition_json?: Json | null
          action_type?: string
          action_config?: Json | null
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      operational_automation_log: {
        Row: {
          log_id: string
          rule_id: string | null
          entity_type: string
          entity_id: string
          status: string
          error_message: string | null
          retry_count: number
          max_retries: number
          created_at: string
        }
        Insert: {
          log_id?: string
          rule_id?: string | null
          entity_type: string
          entity_id: string
          status: string
          error_message?: string | null
          retry_count?: number
          max_retries?: number
          created_at?: string
        }
        Update: {
          log_id?: string
          rule_id?: string | null
          entity_type?: string
          entity_id?: string
          status?: string
          error_message?: string | null
          retry_count?: number
          max_retries?: number
          created_at?: string
        }
        Relationships: []
      }
      operational_approval: {
        Row: {
          approval_id: string
          entity_type: string
          entity_id: string
          submitted_by: string
          current_approver_id: string | null
          current_level: number
          max_levels: number
          approval_chain: Json
          status: string
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          approval_id?: string
          entity_type: string
          entity_id: string
          submitted_by: string
          current_approver_id?: string | null
          current_level?: number
          max_levels?: number
          approval_chain: Json
          status?: string
          remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          approval_id?: string
          entity_type?: string
          entity_id?: string
          submitted_by?: string
          current_approver_id?: string | null
          current_level?: number
          max_levels?: number
          approval_chain?: Json
          status?: string
          remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      operational_approval_history: {
        Row: {
          approval_history_id: string
          approval_id: string
          level: number
          approver_id: string
          action: string
          remarks: string | null
          created_at: string
        }
        Insert: {
          approval_history_id?: string
          approval_id: string
          level: number
          approver_id: string
          action: string
          remarks?: string | null
          created_at?: string
        }
        Update: {
          approval_history_id?: string
          approval_id?: string
          level?: number
          approver_id?: string
          action?: string
          remarks?: string | null
          created_at?: string
        }
        Relationships: []
      }
      operational_escalation_rule: {
        Row: {
          rule_id: string
          entity_type: string
          trigger_status: string
          timeout_minutes: number
          escalate_to_role: string | null
          escalate_to_manager_depth: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          rule_id?: string
          entity_type: string
          trigger_status: string
          timeout_minutes: number
          escalate_to_role?: string | null
          escalate_to_manager_depth?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          rule_id?: string
          entity_type?: string
          trigger_status?: string
          timeout_minutes?: number
          escalate_to_role?: string | null
          escalate_to_manager_depth?: number
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
