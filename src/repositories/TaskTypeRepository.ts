import prisma from '@/lib/db/prisma'
import type { task_type, Prisma } from '@prisma/client'

export type TaskType = task_type
export type TaskTypeInsert = Prisma.task_typeUncheckedCreateInput
export type TaskTypeUpdate = Prisma.task_typeUncheckedUpdateInput

export class TaskTypeRepository {
  static async createTaskType(data: TaskTypeInsert): Promise<TaskType> {
    return prisma.task_type.create({ data: data as Prisma.task_typeUncheckedCreateInput })
  }

  static async getTaskTypeById(taskTypeId: string): Promise<TaskType | null> {
    return prisma.task_type.findUnique({ where: { task_type_id: taskTypeId } })
  }

  static async getTaskTypeByNameAndDepartment(
    name: string,
    departmentId: string
  ): Promise<TaskType | null> {
    return prisma.task_type.findFirst({ where: { name, department_id: departmentId } })
  }

  static async listAllTaskTypes(): Promise<TaskType[]> {
    return prisma.task_type.findMany({ orderBy: { name: 'asc' } })
  }

  static async listTaskTypesByDepartment(departmentId: string): Promise<TaskType[]> {
    return prisma.task_type.findMany({
      where: { department_id: departmentId },
      orderBy: { name: 'asc' },
    })
  }

  static async updateTaskType(taskTypeId: string, updates: TaskTypeUpdate): Promise<TaskType> {
    return prisma.task_type.update({
      where: { task_type_id: taskTypeId },
      data: updates as Prisma.task_typeUncheckedUpdateInput,
    })
  }
}