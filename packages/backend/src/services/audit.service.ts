import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface AuditLogData {
  actorId: string
  action: string
  targetType: string
  targetId: string
  details?: string
  ipAddress?: string
}

export async function createAuditLog(data: AuditLogData) {
  return prisma.auditLog.create({
    data: {
      actorId: data.actorId,
      action: data.action,
      targetType: data.targetType,
      targetId: data.targetId,
      details: data.details,
      ipAddress: data.ipAddress,
    },
  })
}

export async function getAuditLogs(filters: {
  actorId?: string
  targetType?: string
  targetId?: string
  action?: string
  startDate?: Date
  endDate?: Date
  limit?: number
  offset?: number
}) {
  const where: any = {}

  if (filters.actorId) where.actorId = filters.actorId
  if (filters.targetType) where.targetType = filters.targetType
  if (filters.targetId) where.targetId = filters.targetId
  if (filters.action) where.action = filters.action

  if (filters.startDate || filters.endDate) {
    where.createdAt = {}
    if (filters.startDate) where.createdAt.gte = filters.startDate
    if (filters.endDate) where.createdAt.lte = filters.endDate
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        actor: { select: { id: true, name: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 50,
      skip: filters.offset || 0,
    }),
    prisma.auditLog.count({ where }),
  ])

  return { logs, total }
}

export async function logDataAccess(actorId: string, targetType: string, targetId: string) {
  return createAuditLog({
    actorId,
    action: 'data_access',
    targetType,
    targetId,
    details: `访问了 ${targetType} 数据`,
  })
}

export async function logDataModification(actorId: string, targetType: string, targetId: string, details: string) {
  return createAuditLog({
    actorId,
    action: 'data_modification',
    targetType,
    targetId,
    details,
  })
}

export async function logDataDeletion(actorId: string, targetType: string, targetId: string) {
  return createAuditLog({
    actorId,
    action: 'data_deletion',
    targetType,
    targetId,
    details: `删除了 ${targetType} 数据`,
  })
}

export async function logAuthEvent(actorId: string, action: string, details: string) {
  return createAuditLog({
    actorId,
    action,
    targetType: 'user',
    targetId: actorId,
    details,
  })
}
