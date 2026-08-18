import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )

  try {
    // 1. Fetch tables separately to avoid postgrest relation ambiguity
    const { data: employees, error: empErr } = await supabase.from('employee').select('*');
    if (empErr) throw new Error(`Employee query failed: ${empErr.message}`)

    const { data: accounts } = await supabase.from('user_account').select('*');
    const { data: roles } = await supabase.from('employee_role').select('*, role(*)');
    const { data: assignments } = await supabase.from('employment_assignment').select('*');
    const { data: relationships } = await supabase.from('reporting_relationship').select('*');
    const { data: departments } = await supabase.from('department').select('*');
    const { data: designations } = await supabase.from('designation').select('*');

    // 2. Perform in-memory mapping/joining
    const enrichedEmployees = (employees || []).map(emp => {
      const empAccounts = (accounts || []).filter(a => a.employee_id === emp.employee_id);
      const empRoles = (roles || []).filter(r => r.employee_id === emp.employee_id);
      const empAssignments = (assignments || []).filter(a => a.employee_id === emp.employee_id);
      const empRelationships = (relationships || []).filter(r => r.employee_id === emp.employee_id);

      return {
        ...emp,
        user_account: empAccounts,
        employee_role: empRoles,
        employment_assignment: empAssignments,
        reporting_relationship: empRelationships
      }
    });

    // 3. Fetch Supabase Auth users via Admin API
    const { data: authData, error: authErr } = await supabase.auth.admin.listUsers();
    const authUsers = authErr ? [] : authData?.users || [];

    // 4. Fetch system history/audit logs
    const { data: history, error: histErr } = await supabase
      .from('history')
      .select('*')
      .order('timestamp', { ascending: false });

    // 5. Fetch notifications
    const { data: notifications, error: notifErr } = await supabase
      .from('notification')
      .select('*')
      .order('created_at', { ascending: false });

    // 6. Fetch notification recipients
    const { data: recipients } = await supabase
      .from('notification_recipient')
      .select('*');

    return NextResponse.json({
      success: true,
      employees: enrichedEmployees,
      departments: departments || [],
      designations: designations || [],
      authUsers: authUsers.map(u => ({
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at
      })),
      history: history || [],
      notification: notifications || [],
      notification_recipient: recipients || []
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || err, stack: err.stack }, { status: 200 })
  }
}
