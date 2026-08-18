/**
 * academicOptions.ts
 *
 * Static reference data for Grade levels and School Curriculum / Syllabus boards.
 *
 * These are used to populate dropdowns in the Student Profile modal (Sales module).
 * IDs are deterministic UUIDs — safe to store as grade_id / syllabus_id in the
 * student table and resolve back to a display name on any machine without a DB query.
 *
 * To add a new grade or syllabus, append an entry below and redeploy.
 */

export interface GradeOption {
  grade_id: string
  grade_name: string
  display_order: number
}

export interface SyllabusOption {
  syllabus_id: string
  syllabus_name: string
  display_order: number
}

// ─────────────────────────────────────────────────────────────────────────────
// GRADES — academic year / level options
// ─────────────────────────────────────────────────────────────────────────────
export const GRADE_OPTIONS: GradeOption[] = [
  { grade_id: '00000000-0001-0000-0000-000000000001', grade_name: 'Kindergarten (KG)',           display_order: 1  },
  { grade_id: '00000000-0001-0000-0000-000000000002', grade_name: 'Grade 1',                     display_order: 2  },
  { grade_id: '00000000-0001-0000-0000-000000000003', grade_name: 'Grade 2',                     display_order: 3  },
  { grade_id: '00000000-0001-0000-0000-000000000004', grade_name: 'Grade 3',                     display_order: 4  },
  { grade_id: '00000000-0001-0000-0000-000000000005', grade_name: 'Grade 4',                     display_order: 5  },
  { grade_id: '00000000-0001-0000-0000-000000000006', grade_name: 'Grade 5',                     display_order: 6  },
  { grade_id: '00000000-0001-0000-0000-000000000007', grade_name: 'Grade 6',                     display_order: 7  },
  { grade_id: '00000000-0001-0000-0000-000000000008', grade_name: 'Grade 7',                     display_order: 8  },
  { grade_id: '00000000-0001-0000-0000-000000000009', grade_name: 'Grade 8',                     display_order: 9  },
  { grade_id: '00000000-0001-0000-0000-000000000010', grade_name: 'Grade 9',                     display_order: 10 },
  { grade_id: '00000000-0001-0000-0000-000000000011', grade_name: 'Grade 10',                    display_order: 11 },
  { grade_id: '00000000-0001-0000-0000-000000000012', grade_name: 'Grade 11 (Science)',          display_order: 12 },
  { grade_id: '00000000-0001-0000-0000-000000000013', grade_name: 'Grade 11 (Commerce)',         display_order: 13 },
  { grade_id: '00000000-0001-0000-0000-000000000014', grade_name: 'Grade 11 (Arts)',             display_order: 14 },
  { grade_id: '00000000-0001-0000-0000-000000000015', grade_name: 'Grade 12 (Science)',          display_order: 15 },
  { grade_id: '00000000-0001-0000-0000-000000000016', grade_name: 'Grade 12 (Commerce)',         display_order: 16 },
  { grade_id: '00000000-0001-0000-0000-000000000017', grade_name: 'Grade 12 (Arts)',             display_order: 17 },
  { grade_id: '00000000-0001-0000-0000-000000000018', grade_name: 'Foundation / Bridging',       display_order: 18 },
  { grade_id: '00000000-0001-0000-0000-000000000019', grade_name: 'University – Year 1',         display_order: 19 },
  { grade_id: '00000000-0001-0000-0000-000000000020', grade_name: 'University – Year 2',         display_order: 20 },
  { grade_id: '00000000-0001-0000-0000-000000000021', grade_name: 'University – Year 3',         display_order: 21 },
  { grade_id: '00000000-0001-0000-0000-000000000022', grade_name: 'University – Year 4',         display_order: 22 },
  { grade_id: '00000000-0001-0000-0000-000000000023', grade_name: 'Adult / Professional Learning', display_order: 23 },
]

// ─────────────────────────────────────────────────────────────────────────────
// SYLLABUSES — school curriculum / board types
// ─────────────────────────────────────────────────────────────────────────────
export const SYLLABUS_OPTIONS: SyllabusOption[] = [
  { syllabus_id: '00000000-0002-0000-0000-000000000001', syllabus_name: 'CBSE (India)',                         display_order: 1  },
  { syllabus_id: '00000000-0002-0000-0000-000000000002', syllabus_name: 'ICSE / ISC (India)',                   display_order: 2  },
  { syllabus_id: '00000000-0002-0000-0000-000000000003', syllabus_name: 'State Board (India)',                  display_order: 3  },
  { syllabus_id: '00000000-0002-0000-0000-000000000004', syllabus_name: 'IB (International Baccalaureate)',     display_order: 4  },
  { syllabus_id: '00000000-0002-0000-0000-000000000005', syllabus_name: 'IGCSE / Cambridge (UK)',               display_order: 5  },
  { syllabus_id: '00000000-0002-0000-0000-000000000006', syllabus_name: 'A-Levels (UK)',                       display_order: 6  },
  { syllabus_id: '00000000-0002-0000-0000-000000000007', syllabus_name: 'American Curriculum (US Common Core)', display_order: 7  },
  { syllabus_id: '00000000-0002-0000-0000-000000000008', syllabus_name: 'Australian Curriculum',               display_order: 8  },
  { syllabus_id: '00000000-0002-0000-0000-000000000009', syllabus_name: 'British National Curriculum',         display_order: 9  },
  { syllabus_id: '00000000-0002-0000-0000-000000000010', syllabus_name: 'Canadian Curriculum',                 display_order: 10 },
  { syllabus_id: '00000000-0002-0000-0000-000000000011', syllabus_name: 'MoE UAE Curriculum',                  display_order: 11 },
  { syllabus_id: '00000000-0002-0000-0000-000000000012', syllabus_name: 'MOE Singapore Curriculum',            display_order: 12 },
  { syllabus_id: '00000000-0002-0000-0000-000000000013', syllabus_name: 'French Baccalaureate',                display_order: 13 },
  { syllabus_id: '00000000-0002-0000-0000-000000000014', syllabus_name: 'German Abitur',                       display_order: 14 },
  { syllabus_id: '00000000-0002-0000-0000-000000000015', syllabus_name: 'Other / Custom Curriculum',           display_order: 15 },
]
