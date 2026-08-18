import prisma from '@/lib/db/prisma'
import type { task, Prisma } from '@prisma/client'

export type TaskRecord = task
export type TaskInsert = Prisma.taskUncheckedCreateInput
export type TaskUpdate = Prisma.taskUncheckedUpdateInput

export class TaskRepository {
  static async createTask(data: TaskInsert): Promise<TaskRecord> {
    return prisma.task.create({ data: data as Prisma.taskUncheckedCreateInput })
  }

  static async getTaskById(taskId: string): Promise<TaskRecord | null> {
    return prisma.task.findUnique({ where: { task_id: taskId } })
  }

  static async listAllTasks(): Promise<TaskRecord[]> {
    return prisma.task.findMany({ orderBy: { created_at: 'desc' } })
  }

  static async listTasksByAssignee(employeeId: string): Promise<TaskRecord[]> {
    return prisma.task.findMany({
      where: { assigned_to: employeeId },
      orderBy: { due_date: 'asc' },
    })
  }

  static async listTasksByDepartment(departmentId: string): Promise<TaskRecord[]> {
    return prisma.task.findMany({
      where: { department_id: departmentId },
      orderBy: { due_date: 'asc' },
    })
  }

  static async listChildTasks(parentTaskId: string): Promise<TaskRecord[]> {
    return prisma.task.findMany({
      where: { parent_task_id: parentTaskId },
      orderBy: { created_at: 'asc' },
    })
  }

  static async updateTask(taskId: string, updates: TaskUpdate): Promise<TaskRecord> {
    return prisma.task.update({
      where: { task_id: taskId },
      data: updates as Prisma.taskUncheckedUpdateInput,
    })
  }

  static async deleteTask(taskId: string): Promise<void> {
    await prisma.task.delete({ where: { task_id: taskId } })
  }
}
