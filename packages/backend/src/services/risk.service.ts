import { PrismaClient, RiskType } from '@prisma/client'

const prisma = new PrismaClient()

export async function createRiskFlag(
  paperId: string,
  questionId: string | null,
  riskType: RiskType,
  description: string
) {
  return prisma.riskFlag.create({
    data: {
      paperId,
      questionId,
      riskType,
      description,
    },
  })
}

export async function getPaperRiskFlags(paperId: string) {
  return prisma.riskFlag.findMany({
    where: { paperId },
    orderBy: { createdAt: 'desc' },
  })
}

export async function resolveRiskFlag(riskId: string) {
  return prisma.riskFlag.update({
    where: { id: riskId },
    data: { resolved: true },
  })
}

export async function getUnresolvedRiskCount(paperId: string): Promise<number> {
  return prisma.riskFlag.count({
    where: { paperId, resolved: false },
  })
}
