import { PrismaClient, ReviewStatus } from '@prisma/client'

const prisma = new PrismaClient()

export async function getReviewQuestions(paperId: string) {
  return prisma.question.findMany({
    where: { paperId },
    include: {
      options: true,
      formulas: true,
      audioScripts: {
        orderBy: { version: 'desc' },
        take: 1,
      },
      riskFlags: { where: { resolved: false } },
    },
    orderBy: { questionNo: 'asc' },
  })
}

export async function updateQuestionReviewStatus(
  questionId: string,
  status: ReviewStatus,
  reviewerId: string,
  reason?: string
) {
  const question = await prisma.question.findUnique({
    where: { id: questionId },
  })
  if (!question) {
    throw new Error('题目不存在')
  }

  const updated = await prisma.question.update({
    where: { id: questionId },
    data: { reviewStatus: status },
  })

  await prisma.reviewLog.create({
    data: {
      paperId: question.paperId,
      questionId,
      reviewerId,
      action: status,
      previousStatus: question.reviewStatus,
      reason,
    },
  })

  return updated
}

export async function confirmQuestion(questionId: string, reviewerId: string) {
  return updateQuestionReviewStatus(questionId, 'confirmed', reviewerId)
}

export async function rejectQuestion(questionId: string, reviewerId: string, reason: string) {
  return updateQuestionReviewStatus(questionId, 'rejected', reviewerId, reason)
}

export async function skipQuestion(questionId: string, reviewerId: string) {
  return updateQuestionReviewStatus(questionId, 'skipped', reviewerId)
}

export async function getReviewLogs(paperId: string) {
  return prisma.reviewLog.findMany({
    where: { paperId },
    include: {
      reviewer: { select: { id: true, name: true, role: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getReviewProgress(paperId: string) {
  const total = await prisma.question.count({ where: { paperId } })
  const confirmed = await prisma.question.count({
    where: { paperId, reviewStatus: 'confirmed' },
  })
  const rejected = await prisma.question.count({
    where: { paperId, reviewStatus: 'rejected' },
  })
  const skipped = await prisma.question.count({
    where: { paperId, reviewStatus: 'skipped' },
  })
  const pending = await prisma.question.count({
    where: { paperId, reviewStatus: 'pending' },
  })
  const flagged = await prisma.question.count({
    where: { paperId, reviewStatus: 'flagged' },
  })

  return {
    total,
    confirmed,
    rejected,
    skipped,
    pending,
    flagged,
    reviewed: confirmed + rejected + skipped,
    isComplete: total > 0 && (confirmed + rejected + skipped) === total,
  }
}

export async function canPublishPaper(paperId: string): Promise<boolean> {
  const progress = await getReviewProgress(paperId)
  return progress.isComplete
}

export async function canGenerateAudio(paperId: string): Promise<boolean> {
  const total = await prisma.question.count({ where: { paperId } })
  const confirmed = await prisma.question.count({
    where: { paperId, reviewStatus: 'confirmed' },
  })
  return total > 0 && confirmed === total
}
