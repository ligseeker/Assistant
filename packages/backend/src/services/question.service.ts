import { PrismaClient, QuestionType, ReviewStatus } from '@prisma/client'

const prisma = new PrismaClient()

export interface StructuredQuestion {
  questionNo: string
  type: QuestionType
  stem: string
  options: { label: string; content: string }[]
}

export async function createQuestion(
  paperId: string,
  questionNo: string,
  type: QuestionType,
  stem: string,
  options?: { label: string; content: string }[]
) {
  return prisma.question.create({
    data: {
      paperId,
      questionNo,
      type,
      stem,
      reviewStatus: 'pending',
      options: options
        ? {
            create: options.map((opt) => ({
              label: opt.label,
              content: opt.content,
            })),
          }
        : undefined,
    },
    include: {
      options: true,
      formulas: true,
    },
  })
}

export async function getQuestion(questionId: string) {
  return prisma.question.findUnique({
    where: { id: questionId },
    include: {
      options: true,
      formulas: true,
      audioScripts: true,
      audioFiles: true,
    },
  })
}

export async function getPaperQuestions(paperId: string) {
  return prisma.question.findMany({
    where: { paperId },
    include: {
      options: true,
      formulas: true,
      audioScripts: true,
    },
    orderBy: { questionNo: 'asc' },
  })
}

export async function updateQuestionReviewStatus(questionId: string, status: ReviewStatus) {
  return prisma.question.update({
    where: { id: questionId },
    data: { reviewStatus: status },
  })
}

export async function updateQuestion(questionId: string, data: { stem?: string; type?: QuestionType }) {
  return prisma.question.update({
    where: { id: questionId },
    data,
  })
}

export async function deleteQuestion(questionId: string) {
  return prisma.question.delete({ where: { id: questionId } })
}

export function detectQuestionType(text: string): QuestionType {
  // Detect question type based on text patterns
  const lowerText = text.toLowerCase()

  // Check for multiple choice indicators
  if (lowerText.includes('下列哪些') || lowerText.includes('多选') || lowerText.includes('选择所有')) {
    return 'multiple_choice'
  }

  // Check for true/false indicators
  if (lowerText.includes('正确') && lowerText.includes('错误') ||
      lowerText.includes('对') && lowerText.includes('错') ||
      lowerText.includes('√') && lowerText.includes('×')) {
    return 'true_false'
  }

  // Check for fill in blank indicators
  if (lowerText.includes('____') || lowerText.includes('填空') ||
      /[(（] *[)）]/.test(text)) {
    return 'fill_in_blank'
  }

  // Check for single choice indicators (A/B/C/D options)
  if (/[A-D]\s*[.、)）]/.test(text)) {
    return 'single_choice'
  }

  // Default to short answer
  return 'short_answer'
}

export function checkQuestionNumberContinuity(questions: { questionNo: string }[]): string[] {
  const warnings: string[] = []
  const numbers = questions
    .map((q) => parseInt(q.questionNo))
    .filter((n) => !isNaN(n))
    .sort((a, b) => a - b)

  for (let i = 1; i < numbers.length; i++) {
    if (numbers[i] - numbers[i - 1] > 1) {
      warnings.push(`题号不连续，缺少第 ${numbers[i - 1] + 1} 到 ${numbers[i] - 1} 题`)
    }
  }

  return warnings
}

export function checkOptionCompleteness(question: StructuredQuestion): string[] {
  const warnings: string[] = []

  if (question.type === 'single_choice' || question.type === 'multiple_choice') {
    if (question.options.length < 4) {
      warnings.push(`第 ${question.questionNo} 题选项不完整（只有 ${question.options.length} 个选项）`)
    }
  }

  return warnings
}
