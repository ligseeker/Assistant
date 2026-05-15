import { PrismaClient, PaperStatus } from '@prisma/client'
import { parseDocumentJob } from '../jobs/parse-document.job'
import { structureQuestionsJob } from '../jobs/structure-questions.job'
import { taskQueue, createWorker } from '../config/queue'

const prisma = new PrismaClient()

export type AgentStep =
  | 'parse_document'
  | 'structure_questions'
  | 'process_formulas'
  | 'generate_script'
  | 'check_risks'
  | 'waiting_review'
  | 'generate_audio'
  | 'merge_audio'

export const stepOrder: AgentStep[] = [
  'parse_document',
  'structure_questions',
  'process_formulas',
  'generate_script',
  'check_risks',
  'waiting_review',
]

export function getNextStep(currentStep: AgentStep): AgentStep | null {
  const currentIndex = stepOrder.indexOf(currentStep)
  if (currentIndex === -1 || currentIndex >= stepOrder.length - 1) {
    return null
  }
  return stepOrder[currentIndex + 1]
}

export function getStepStatus(step: AgentStep): PaperStatus {
  const statusMap: Record<AgentStep, PaperStatus> = {
    parse_document: 'parsing',
    structure_questions: 'structuring',
    process_formulas: 'formula_processing',
    generate_script: 'script_generating',
    check_risks: 'risk_checking',
    waiting_review: 'waiting_review',
    generate_audio: 'generating_audio',
    merge_audio: 'completed',
  }
  return statusMap[step]
}

export async function startAgentWorkflow(paperId: string) {
  const paper = await prisma.paper.findUnique({ where: { id: paperId } })
  if (!paper) {
    throw new Error('试卷不存在')
  }

  // Create agent task
  const agentTask = await prisma.agentTask.create({
    data: {
      paperId,
      taskType: 'parse_document',
      status: 'pending',
      currentStep: 'parse_document',
    },
  })

  // Add to queue
  await taskQueue.add('parse_document', {
    paperId,
    taskId: agentTask.id,
  })

  return agentTask
}

export async function retryAgentTask(taskId: string) {
  const task = await prisma.agentTask.findUnique({ where: { id: taskId } })
  if (!task) {
    throw new Error('任务不存在')
  }

  if (task.status !== 'failed') {
    throw new Error('只能重试失败的任务')
  }

  // Reset task status
  await prisma.agentTask.update({
    where: { id: taskId },
    data: {
      status: 'pending',
      errorMessage: null,
      startedAt: null,
      completedAt: null,
    },
  })

  // Add back to queue
  await taskQueue.add(task.taskType, {
    paperId: task.paperId,
    taskId: task.id,
  })

  return task
}

export async function getAgentTaskStatus(taskId: string) {
  const task = await prisma.agentTask.findUnique({
    where: { id: taskId },
    include: { paper: true },
  })

  if (!task) {
    throw new Error('任务不存在')
  }

  const currentIndex = stepOrder.indexOf(task.currentStep as AgentStep)
  const progress = currentIndex >= 0 ? ((currentIndex + 1) / stepOrder.length) * 100 : 0

  return {
    ...task,
    progress: Math.round(progress),
    currentStepIndex: currentIndex,
    totalSteps: stepOrder.length,
  }
}

export async function getPaperAgentTasks(paperId: string) {
  return prisma.agentTask.findMany({
    where: { paperId },
    orderBy: { createdAt: 'desc' },
  })
}

export async function manualTakeover(paperId: string, userId: string) {
  // Update paper status to waiting_review
  await prisma.paper.update({
    where: { id: paperId },
    data: { status: 'waiting_review' },
  })

  // Create audit log
  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: 'manual_takeover',
      targetType: 'paper',
      targetId: paperId,
      details: '用户接管了 Agent 处理流程',
    },
  })

  return { success: true }
}
