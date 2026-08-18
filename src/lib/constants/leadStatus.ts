export enum LeadStatus {
  // New Pipeline Stages
  NEW = 'New',
  FIRST_CONTACT = 'First Contact',
  CONNECTED = 'Connected',
  QUALIFIED = 'Qualified',
  DEMO_SCHEDULED = 'Demo Scheduled',
  DEMO_COMPLETED = 'Demo Completed',
  INTERESTED = 'Interested',
  NEGOTIATION = 'Negotiation',
  PAID = 'Paid',
  ACADEMIC_HANDOVER = 'Academic Handover',

  // Legacy Stages kept for compatibility
  NON_QUALIFIED = 'Non-Qualified',
  DEMO_BOOKED = 'Demo Booked',
  DEMO_RESCHEDULED = 'Demo Rescheduled',
  DEMO_ATTENDED = 'Demo Attended',
  NOT_INTERESTED = 'Not Interested',
  NURTURE = 'Nurture',
  ENROLLED = 'Enrolled',
  LOST = 'Lost',
  JUNK = 'Junk'
}

export const LEAD_STATUS_VALUES = Object.values(LeadStatus)

