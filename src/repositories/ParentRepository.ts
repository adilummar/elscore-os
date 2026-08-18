import prisma from '@/lib/db/prisma'
import type { parent, Prisma } from '@prisma/client'

export type RawParent = parent

export class ParentRepository {
  static async getParentsByIds(parentIds: string[]): Promise<RawParent[]> {
    if (parentIds.length === 0) return []
    return prisma.parent.findMany({ where: { parent_id: { in: parentIds } } })
  }


  static async getParentById(parentId: string): Promise<RawParent | null> {
    return prisma.parent.findUnique({ where: { parent_id: parentId } })
  }

  static async createParent(data: Prisma.parentUncheckedCreateInput): Promise<void> {
    await prisma.parent.create({ data })
  }

  static async updateParent(
    parentId: string,
    data: Prisma.parentUncheckedUpdateInput
  ): Promise<void> {
    await prisma.parent.update({ where: { parent_id: parentId }, data })
  }

  static normalizePhone(phone: string): { national: string; international: string } {
    const digitsOnly = phone.replace(/\D/g, '')
    const national = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : digitsOnly
    const countryCode = digitsOnly.length > 10 ? digitsOnly.slice(0, digitsOnly.length - 10) : '91'
    return { national, international: `+${countryCode}${national}` }
  }

  static normalizeEmail(email?: string | null): string | null {
    if (!email || !email.trim()) return null
    return email.trim().toLowerCase()
  }

  static async findParentByPhoneOrEmail(
    phone: string,
    email?: string | null
  ): Promise<RawParent | null> {
    const { national } = this.normalizePhone(phone)
    const cleanEmail = this.normalizeEmail(email)

    const parents = await prisma.parent.findMany()
    if (!parents.length) return null

    const match = parents.find(p => {
      if (cleanEmail && p.email && p.email.trim().toLowerCase() === cleanEmail) return true
      if (p.phone_number) {
        const digits = p.phone_number.replace(/\D/g, '')
        if (digits.endsWith(national) || digits === national) return true
      }
      if (p.whatsapp_number) {
        const digits = p.whatsapp_number.replace(/\D/g, '')
        if (digits.endsWith(national) || digits === national) return true
      }
      return false
    })

    return match || null
  }

  static async deleteParent(parentId: string): Promise<void> {
    await prisma.parent.delete({ where: { parent_id: parentId } })
  }
}
