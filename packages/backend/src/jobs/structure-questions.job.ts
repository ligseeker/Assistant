import { PrismaClient } from '@prisma/client'
import { structureQuestions, mapQuestionType, detectAnswerLeak, removeAnswerContent } from '../services/llm.service'
import { createQuestion, checkQuestionNumberContinuity } from '../services/question.service'
import { updatePaperStatus } from '../services/paper.service'
import { createRiskFlag } from '../services/risk.service'

const prisma = new PrismaClient()

export async function structureQuestionsJob(data: { paperId: string; ocrText: string }) {
  const { paperId, ocrText } = data

  try {
    // Update paper status to structuring
    await updatePaperStatus(paperId, 'structuring')

    // Call LLM to structure questions
    const structuredQuestions = await structureQuestions(ocrText)

    // Check for question number continuity
    const continuityWarnings = checkQuestionNumberContinuity(structuredQuestions)
    for (const warning of continuityWarnings) {
      await createRiskFlag(paperId, null, 'options_incomplete', warning)
    }

    // Create questions in database
    for (const sq of structuredQuestions) {
      const questionType = mapQuestionType(sq.type)

      // Check for answer leak in stem
      const hasAnswerLeak = await detectAnswerLeak(sq.stem)
      if (hasAnswerLeak) {
        await createRiskFlag(paperId, null, 'answer_leak_risk', `第 ${sq.questionNo} 题可能包含答案内容`)
        // Clean the stem
        sq.stem = await removeAnswerContent(sq.stem)
      }

      await createQuestion(paperId, sq.questionNo, questionType, sq.stem, sq.options)
    }

    // Update paper status to next step
    await updatePaperStatus(paperId, 'formula_processing')

    return { success: true, questionCount: structuredQuestions.length }
  } catch (error: any) {
    // Update paper status to failed
    await updatePaperStatus(paperId, 'processing_failed')
    throw error
  }
}
