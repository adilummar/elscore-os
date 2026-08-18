import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const supabase = createAdminClient()
    
    // 1. Get recent leads
    const { data: leads, error: leadErr } = await supabase
      .from('lead')
      .select('lead_id, lead_no, parent_id')
      .limit(10)

    // 2. Get recent parents
    const { data: parents, error: parentErr } = await supabase
      .from('parent')
      .select('parent_id, parent_no, parent_name')
      .limit(10)

    // 3. Check if parent_id exists for lead ID b6848283-ce10-4493-9ef3-1dc... (from ADDITIONAL_METADATA)
    const { data: specificLead, error: specificLeadErr } = await supabase
      .from('lead')
      .select('lead_id, lead_no, parent_id')
      .ilike('lead_id', 'b6848283%')
      .maybeSingle()

    let specificParent = null
    if (specificLead) {
      const { data: p } = await supabase
        .from('parent')
        .select('parent_id, parent_no, parent_name')
        .eq('parent_id', specificLead.parent_id)
        .maybeSingle()
      specificParent = p
    }

    return NextResponse.json({
      success: true,
      leadErr: leadErr?.message || null,
      parentErr: parentErr?.message || null,
      specificLeadErr: specificLeadErr?.message || null,
      leads,
      parents,
      specificLead,
      specificParent
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message })
  }
}
