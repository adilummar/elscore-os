import prisma from '@/lib/db/prisma'
import type { payment, Prisma } from '@prisma/client'

export type RawPayment = payment

export class PaymentRepository {
  static async getPaymentsByAdmissionIds(admissionIds: string[]): Promise<RawPayment[]> {
    if (admissionIds.length === 0) return []
    return prisma.payment.findMany({
      where: { admission_id: { in: admissionIds } },
    })
  }

  static async getPaymentById(paymentId: string): Promise<RawPayment | null> {
    return prisma.payment.findUnique({ where: { payment_id: paymentId } })
  }

  static async createPayment(data: Prisma.paymentUncheckedCreateInput): Promise<RawPayment> {
    return prisma.payment.create({ data })
  }

  static async updatePayment(
    paymentId: string,
    updates: Prisma.paymentUncheckedUpdateInput
  ): Promise<RawPayment> {
    return prisma.payment.update({
      where: { payment_id: paymentId },
      data: { ...updates, updated_at: new Date() },
    })
  }
}
