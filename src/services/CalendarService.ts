import prisma from '@/lib/db/prisma'

export interface BusinessCalendarRecord {
  calendar_id: string
  working_days: string[]
  office_start_time: string
  office_end_time: string
  time_zone: string
  created_at: string
  updated_at: string
}

export interface BusinessHolidayRecord {
  holiday_id: string
  name: string
  holiday_date: string
  created_at: string
}

const FALLBACK_CALENDAR_ID = 'c1a5b8d2-4321-4f8e-90ab-123456789012'

function mapCalendar(record: any): BusinessCalendarRecord {
  return {
    calendar_id: record.calendar_id,
    working_days: record.working_days,
    office_start_time: record.office_start_time instanceof Date
      ? record.office_start_time.toISOString().slice(11, 19)
      : String(record.office_start_time).slice(0, 8),
    office_end_time: record.office_end_time instanceof Date
      ? record.office_end_time.toISOString().slice(11, 19)
      : String(record.office_end_time).slice(0, 8),
    time_zone: record.time_zone,
    created_at: record.created_at instanceof Date
      ? record.created_at.toISOString()
      : record.created_at,
    updated_at: record.updated_at instanceof Date
      ? record.updated_at.toISOString()
      : record.updated_at,
  }
}

function mapHoliday(record: any): BusinessHolidayRecord {
  return {
    holiday_id: record.holiday_id,
    name: record.name,
    holiday_date: record.holiday_date,
    created_at: record.created_at instanceof Date
      ? record.created_at.toISOString()
      : record.created_at,
  }
}

export class CalendarService {
  /**
   * Retrieves the active business calendar configuration.
   * Uses admin client to bypass RLS and always return accurate data.
   */
  static async getCalendar(): Promise<BusinessCalendarRecord> {
    const record = await prisma.business_calendar.findFirst()

    if (!record) {
      // Fallback/Default seeded calendar — DB row missing, auto-create it
      const inserted = await prisma.business_calendar.create({
        data: {
          calendar_id: FALLBACK_CALENDAR_ID,
          working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          office_start_time: '09:00:00',
          office_end_time: '18:00:00',
          time_zone: 'Asia/Kolkata'
        }
      })
      return mapCalendar(inserted)
    }

    return mapCalendar(record)
  }

  /**
   * Updates the business calendar configuration.
   */
  static async updateCalendar(
    calendarId: string,
    workingDays: string[],
    startTime: string,
    endTime: string,
    timeZone: string
  ): Promise<BusinessCalendarRecord> {
    const record = await prisma.business_calendar.update({
      where: { calendar_id: calendarId },
      data: {
        working_days: workingDays,
        office_start_time: startTime,
        office_end_time: endTime,
        time_zone: timeZone,
        updated_at: new Date()
      }
    })

    if (!record) {
      throw new Error('Calendar update returned no data. Calendar record may not exist.')
    }

    return mapCalendar(record)
  }

  /**
   * Registers a new holiday in the business calendar.
   */
  static async addHoliday(name: string, dateStr: string): Promise<BusinessHolidayRecord> {
    if (!name || name.trim().length === 0) {
      throw new Error('Holiday name is required.')
    }
    if (!dateStr) {
      throw new Error('Holiday date is required.')
    }

    const record = await prisma.business_holiday.create({
      data: {
        name: name.trim(),
        holiday_date: dateStr
      }
    })

    return mapHoliday(record)
  }

  /**
   * Updates an existing holiday's name and/or date.
   */
  static async updateHoliday(holidayId: string, name: string, dateStr: string): Promise<BusinessHolidayRecord> {
    if (!name || name.trim().length === 0) {
      throw new Error('Holiday name is required.')
    }
    if (!dateStr) {
      throw new Error('Holiday date is required.')
    }

    try {
      const record = await prisma.business_holiday.update({
        where: { holiday_id: holidayId },
        data: { name: name.trim(), holiday_date: dateStr }
      })
      return mapHoliday(record)
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new Error(`A holiday already exists on ${dateStr}. Each date can only have one holiday.`)
      }
      throw new Error(`Failed to update holiday: ${error.message}`)
    }
  }

  /**
   * Lists all registered holidays.
   */
  static async getHolidays(): Promise<BusinessHolidayRecord[]> {
    const records = await prisma.business_holiday.findMany({
      orderBy: { holiday_date: 'asc' }
    })
    return records.map(mapHoliday)
  }

  /**
   * Validates if a date is a standard working business day.
   * Checks if it's in working_days and NOT a holiday.
   */
  static async isWorkingDay(date: Date): Promise<boolean> {
    const calendar = await this.getCalendar()
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dayName = daysOfWeek[date.getDay()]

    // Check working day status
    if (!calendar.working_days.includes(dayName)) {
      return false
    }

    // Check holiday status
    const dateStr = date.toISOString().split('T')[0]
    const holiday = await prisma.business_holiday.findUnique({
      where: { holiday_date: dateStr },
      select: { holiday_id: true }
    })

    if (holiday) {
      return false
    }

    return true
  }

  /**
   * Validates if the given datetime is within standard office hours.
   */
  static async isWithinOfficeHours(date: Date): Promise<boolean> {
    const calendar = await this.getCalendar()
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const seconds = date.getSeconds().toString().padStart(2, '0')
    const timeStr = `${hours}:${minutes}:${seconds}`

    return timeStr >= calendar.office_start_time && timeStr <= calendar.office_end_time
  }

  /**
   * Deletes a registered holiday.
   */
  static async deleteHoliday(holidayId: string): Promise<void> {
    await prisma.business_holiday.delete({
      where: { holiday_id: holidayId }
    })
  }
}