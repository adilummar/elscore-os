import { OperationalAutomationRepository, type OperationalAutomationRule, type OperationalAutomationLog } from '@/repositories/OperationalAutomationRepository'
import { AssignmentService } from '@/services/AssignmentService'
import { DailyOperationsService } from '@/services/DailyOperationsService'
import { PlatformService } from '@/services/PlatformService'
import { EventBus } from '@/lib/platform/EventBus'
import { TaskTypeRepository } from '@/repositories/TaskTypeRepository'
import { DepartmentRepository } from '@/repositories/DepartmentRepository'

export class AutomationService {
  /**
   * Registers a trigger event and executes any matching automation rules.
   */
  static async triggerEvent(
    eventName: string,
    entityType: string,
    entityId: string,
    performerId: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    const rules = await OperationalAutomationRepository.listActiveRulesForEvent(eventName)

    for (const rule of rules) {
      // 1. Evaluate condition
      const passes = this.evaluateCondition(rule.condition_json as Record<string, any> | null, metadata)
      if (!passes) continue

      // 2. Initialize execution log
      const log = await OperationalAutomationRepository.logExecution({
        rule_id: rule.rule_id,
        entity_type: entityType,
        entity_id: entityId,
        status: 'Pending'
      })

      // 3. Execute action
      try {
        await this.executeAction(rule.action_type, rule.action_config as Record<string, any> | null, entityId, performerId, metadata)
        await OperationalAutomationRepository.updateExecutionLog(log.log_id, { status: 'Success' })
      } catch (err: any) {
        console.error(`[AutomationService:triggerEvent] Rule ${rule.rule_id} failed:`, err.message)
        await OperationalAutomationRepository.updateExecutionLog(log.log_id, {
          status: 'Failed',
          error_message: err.message
        })
      }
    }
  }

  /**
   * Evaluates if condition parameters match.
   */
  private static evaluateCondition(condition: Record<string, any> | null, metadata?: Record<string, any>): boolean {
    if (!condition) return true // no condition means run unconditionally
    if (!metadata) return false

    // Simple key-value matching
    for (const [key, expectedValue] of Object.entries(condition)) {
      if (metadata[key] !== expectedValue) return false
    }
    return true
  }

  /**
   * Resolves and executes the dynamic action.
   */
  private static async executeAction(
    actionType: string,
    config: Record<string, any> | null,
    entityId: string,
    performerId: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    const actionConfig = config || {}

    // Resolve dynamic task type and department ID
    const taskTypes = await TaskTypeRepository.listAllTaskTypes()
    let taskTypeId = ''
    let departmentId = ''
    if (taskTypes.length > 0) {
      taskTypeId = taskTypes[0].task_type_id
      departmentId = taskTypes[0].department_id
    } else {
      const depts = await DepartmentRepository.listDepartments()
      if (depts.length > 0) {
        departmentId = depts[0].department_id
        const tt = await TaskTypeRepository.createTaskType({
          name: 'Default Automation Task',
          department_id: departmentId,
          status: 'Active'
        })
        taskTypeId = tt.task_type_id
      } else {
        throw new Error('No departments available to initialize default automation task type.')
      }
    }

    const todayStr = new Date().toISOString().split('T')[0]

    switch (actionType) {
      case 'CreateFollowupTask': {
        const title = actionConfig.title || 'Follow-up Task'
        const assignedTo = actionConfig.assigned_to || performerId
        await DailyOperationsService.createTask({
          task_id: crypto.randomUUID(),
          task_type_id: taskTypeId,
          task_number: `TSK-${Math.floor(10000 + Math.random() * 90000)}`,
          title,
          description: `Automated follow-up triggered for entity ID: ${entityId}`,
          department_id: departmentId,
          priority: actionConfig.priority || 'Medium',
          status: 'Pending',
          assigned_to: assignedTo,
          assigned_by: performerId,
          verification_required: false,
          due_date: todayStr,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, performerId)
        break
      }

      case 'NotifyAssignee': {
        const recipients = actionConfig.recipients || [performerId]
        await PlatformService.sendNotification({
          title: actionConfig.title || 'Automation Notification',
          message: actionConfig.message || 'Workflow automation completed successfully.',
          category: actionConfig.category || 'System',
          priority: actionConfig.priority || 'Normal',
          related_module: actionConfig.related_module || 'Operations',
          related_entity_id: entityId,
          created_by: performerId,
          recipients
        })
        break
      }

      case 'CreateOnboardingTasks': {
        const onboardingTasks = ['Complete onboarding documents', 'Setup workstations and login profiles', 'Review company compliance handbooks']
        for (const taskTitle of onboardingTasks) {
          await DailyOperationsService.createTask({
            task_id: crypto.randomUUID(),
            task_type_id: taskTypeId,
            task_number: `TSK-${Math.floor(10000 + Math.random() * 90000)}`,
            title: taskTitle,
            description: `Required onboarding setup for new employee ID: ${entityId}`,
            department_id: departmentId,
            priority: 'High',
            status: 'Pending',
            assigned_to: entityId,
            assigned_by: performerId,
            verification_required: false,
            due_date: todayStr,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }, performerId)
        }
        break
      }

      default:
        throw new Error(`Automation Action type "${actionType}" is unsupported by the engine.`)
    }
  }

  /**
   * Retries any failed automations that haven't exceeded retry limits.
   */
  static async retryFailedAutomations(): Promise<void> {
    const failedLogs = await OperationalAutomationRepository.listFailedLogsPendingRetry()

    for (const log of failedLogs) {
      try {
        // Increment retry count
        const newRetryCount = log.retry_count + 1
        await OperationalAutomationRepository.updateExecutionLog(log.log_id, {
          retry_count: newRetryCount
        })

        // Re-execute
        if (log.rule_id) {
          const rule = await OperationalAutomationRepository.getRuleById(log.rule_id)
          if (rule) {
            await this.executeAction(rule.action_type, rule.action_config as Record<string, any> | null, log.entity_id, log.entity_id)
            await OperationalAutomationRepository.updateExecutionLog(log.log_id, { status: 'Success' })
          }
        }
      } catch (err: any) {
        await OperationalAutomationRepository.updateExecutionLog(log.log_id, {
          error_message: `Retry failed: ${err.message}`
        })
      }
    }
  }
}
