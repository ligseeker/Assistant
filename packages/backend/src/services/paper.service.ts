import { PrismaClient, PaperStatus } from '@prisma/client'
import { storageConfig } from '../config/storage'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'

const prisma = new PrismaClient()

export async function createPaper(
  userId: string,
  file: Express.Multer.File,
  title?: string,
  subject?: string,
  grade?: string
) {
  const fileType = getFileType(file.originalname)
  if (!fileType) {
    throw new Error('不支持的文件格式，请上传图片、PDF 或 Word 文档')
  }

  if (file.size > storageConfig.maxFileSize) {
    throw new Error('文件大小超过限制（最大 50MB）')
  }

  const paper = await prisma.paper.create({
    data: {
      title: title || file.originalname,
      subject,
      grade,
      fileName: file.filename,
      fileType,
      fileSize: file.size,
      status: 'uploaded',
      createdById: userId,
    },
  })

  return paper
}

export async function getPaper(paperId: string) {
  return prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      questions: {
        include: {
          options: true,
          formulas: true,
          audioScripts: true,
        },
      },
      riskFlags: true,
      agentTasks: true,
    },
  })
}

export async function getUserPapers(userId: string) {
  return prisma.paper.findMany({
    where: { createdById: userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { questions: true } },
    },
  })
}

export async function updatePaperStatus(paperId: string, status: PaperStatus) {
  return prisma.paper.update({
    where: { id: paperId },
    data: { status },
  })
}

export async function updatePaperOcrConfidence(paperId: string, confidence: number) {
  return prisma.paper.update({
    where: { id: paperId },
    data: { ocrConfidence: confidence },
  })
}

export async function deletePaper(paperId: string) {
  return prisma.paper.delete({ where: { id: paperId } })
}

function getFileType(filename: string): string | null {
  const ext = path.extname(filename).toLowerCase()
  const typeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }
  return typeMap[ext] || null
}

export function isScannedPdf(mimeType: string): boolean {
  return mimeType === 'application/pdf'
}

export function needsOcr(mimeType: string): boolean {
  return mimeType.startsWith('image/') || mimeType === 'application/pdf'
}
