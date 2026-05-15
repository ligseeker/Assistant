import { PrismaClient } from '@prisma/client'
import { createAuditLog } from './audit.service'

const prisma = new PrismaClient()

export function encryptField(value: string): string {
  // TODO: Implement proper encryption (e.g., AES-256)
  return Buffer.from(value).toString('base64')
}

export function decryptField(encrypted: string): string {
  // TODO: Implement proper decryption
  return Buffer.from(encrypted, 'base64').toString('utf-8')
}

export async function deletePaperData(paperId: string, deleterId: string) {
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      questions: {
        include: {
          options: true,
          formulas: true,
          audioScripts: true,
          audioFiles: true,
          answerRecords: true,
          riskFlags: true,
        },
      },
      agentTasks: true,
      reviewLogs: true,
      riskFlags: true,
    },
  })

  if (!paper) {
    throw new Error('试卷不存在')
  }

  await prisma.answerRecord.deleteMany({ where: { paperId } })

  for (const question of paper.questions) {
    await prisma.audioFile.deleteMany({ where: { questionId: question.id } })
    await prisma.audioScript.deleteMany({ where: { questionId: question.id } })
    await prisma.formula.deleteMany({ where: { questionId: question.id } })
    await prisma.riskFlag.deleteMany({ where: { questionId: question.id } })
    await prisma.questionOption.deleteMany({ where: { questionId: question.id } })
  }

  await prisma.question.deleteMany({ where: { paperId } })
  await prisma.agentTask.deleteMany({ where: { paperId } })
  await prisma.reviewLog.deleteMany({ where: { paperId } })
  await prisma.riskFlag.deleteMany({ where: { paperId } })
  await prisma.paper.delete({ where: { id: paperId } })

  await createAuditLog({
    actorId: deleterId,
    action: 'data_deletion',
    targetType: 'paper',
    targetId: paperId,
    details: '删除了试卷及其所有关联数据',
  })

  return { success: true, message: '试卷及其所有关联数据已删除' }
}

export async function deleteStudentData(studentId: string, deleterId: string) {
  await prisma.answerRecord.deleteMany({ where: { studentId } })

  await createAuditLog({
    actorId: deleterId,
    action: 'data_deletion',
    targetType: 'student_data',
    targetId: studentId,
    details: '删除了学生的所有答题记录',
  })

  return { success: true, message: '学生数据已删除' }
}

export async function exportPaperData(paperId: string, exporterId: string) {
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      questions: {
        include: {
          options: true,
          formulas: true,
          audioScripts: true,
        },
        orderBy: { questionNo: 'asc' },
      },
    },
  })

  if (!paper) {
    throw new Error('试卷不存在')
  }

  await createAuditLog({
    actorId: exporterId,
    action: 'data_export',
    targetType: 'paper',
    targetId: paperId,
    details: '导出了试卷数据',
  })

  return paper
}

export async function exportStudentData(studentId: string, exporterId: string) {
  const records = await prisma.answerRecord.findMany({
    where: { studentId },
    include: {
      paper: { select: { id: true, title: true } },
      question: { select: { id: true, questionNo: true, type: true } },
    },
    orderBy: { submittedAt: 'desc' },
  })

  await createAuditLog({
    actorId: exporterId,
    action: 'data_export',
    targetType: 'student_data',
    targetId: studentId,
    details: '导出了学生答题记录',
  })

  return records
}

export async function getAudioFileWithAuth(audioFileId: string, requesterId: string) {
  const audioFile = await prisma.audioFile.findUnique({
    where: { id: audioFileId },
    include: {
      question: {
        include: {
          paper: true,
        },
      },
    },
  })

  if (!audioFile) {
    throw new Error('音频文件不存在')
  }

  await createAuditLog({
    actorId: requesterId,
    action: 'data_access',
    targetType: 'audio_file',
    targetId: audioFileId,
    details: '访问了音频文件',
  })

  return audioFile
}
