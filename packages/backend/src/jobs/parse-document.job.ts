import { PrismaClient } from '@prisma/client'
import { performOcr, extractTextFromPdf, extractTextFromWord, detectLowConfidence } from '../services/ocr.service'
import { updatePaperStatus, updatePaperOcrConfidence } from '../services/paper.service'
import { createRiskFlag } from '../services/risk.service'

const prisma = new PrismaClient()

export async function parseDocumentJob(data: { paperId: string; taskId: string }) {
  const { paperId, taskId } = data

  try {
    // Update task status to processing
    await prisma.agentTask.update({
      where: { id: taskId },
      data: { status: 'processing', startedAt: new Date() },
    })

    // Update paper status to parsing
    await updatePaperStatus(paperId, 'parsing')

    // Get paper info
    const paper = await prisma.paper.findUnique({ where: { id: paperId } })
    if (!paper) {
      throw new Error('试卷不存在')
    }

    let ocrResult
    const mimeType = paper.fileType

    if (mimeType === 'application/pdf') {
      ocrResult = await extractTextFromPdf(paper.fileName)
    } else if (mimeType.startsWith('application/vnd.openxmlformats-officedocument') || mimeType === 'application/msword') {
      ocrResult = await extractTextFromWord(paper.fileName)
    } else if (mimeType.startsWith('image/')) {
      ocrResult = await performOcr(paper.fileName)
    } else {
      throw new Error('不支持的文件类型')
    }

    // Update paper OCR confidence
    await updatePaperOcrConfidence(paperId, ocrResult.confidence)

    // Check for low confidence and create risk flag
    if (detectLowConfidence(ocrResult)) {
      await createRiskFlag(paperId, null, 'ocr_low_confidence', '部分内容识别置信度较低，请仔细校对')
    }

    // Update task status to completed
    await prisma.agentTask.update({
      where: { id: taskId },
      data: { status: 'completed', completedAt: new Date() },
    })

    // Update paper status to next step
    await updatePaperStatus(paperId, 'structuring')

    return { success: true, ocrResult }
  } catch (error: any) {
    // Update task status to failed
    await prisma.agentTask.update({
      where: { id: taskId },
      data: { status: 'failed', errorMessage: error.message },
    })

    // Update paper status to failed
    await updatePaperStatus(paperId, 'processing_failed')

    throw error
  }
}
