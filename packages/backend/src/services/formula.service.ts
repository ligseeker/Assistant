import { PrismaClient, ReviewStatus } from '@prisma/client'

const prisma = new PrismaClient()

export interface FormulaReading {
  simpleReading: string
  detailedReading: string
}

export async function createFormula(
  questionId: string,
  originalLatex: string,
  simpleReading: string,
  detailedReading: string
) {
  return prisma.formula.create({
    data: {
      questionId,
      originalLatex,
      simpleReading,
      detailedReading,
      reviewStatus: 'pending',
    },
  })
}

export async function getFormula(formulaId: string) {
  return prisma.formula.findUnique({
    where: { id: formulaId },
  })
}

export async function getQuestionFormulas(questionId: string) {
  return prisma.formula.findMany({
    where: { questionId },
  })
}

export async function updateFormulaReading(
  formulaId: string,
  simpleReading?: string,
  detailedReading?: string
) {
  return prisma.formula.update({
    where: { id: formulaId },
    data: {
      simpleReading,
      detailedReading,
    },
  })
}

export async function confirmFormula(formulaId: string, reviewerId: string) {
  return prisma.formula.update({
    where: { id: formulaId },
    data: {
      reviewStatus: 'confirmed',
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    },
  })
}

export async function deleteFormula(formulaId: string) {
  return prisma.formula.delete({ where: { id: formulaId } })
}

export function generateSimpleReading(latex: string): string {
  // This is a placeholder for actual formula reading generation
  // In production, this would use a formula parser and rule-based system

  let reading = latex

  // Basic transformations
  reading = reading.replace(/\^2/g, '的平方')
  reading = reading.replace(/\^3/g, '的三次方')
  reading = reading.replace(/\^(\d+)/g, '的$1次方')
  reading = reading.replace(/\\sqrt\{([^}]+)\}/g, '根号$1')
  reading = reading.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '分数，分子$1，分母$2')
  reading = reading.replace(/\+/g, '加')
  reading = reading.replace(/-/g, '减')
  reading = reading.replace(/\*/g, '乘')
  reading = reading.replace(/\//g, '除以')
  reading = reading.replace(/=/g, '等于')

  return reading
}

export function generateDetailedReading(latex: string): string {
  // This is a placeholder for detailed formula reading generation
  // In production, this would use a more sophisticated parser

  let reading = latex

  // Detailed transformations with markers
  reading = reading.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '分数开始，分子是$1，分母是$2，分数结束')
  reading = reading.replace(/\\sqrt\{([^}]+)\}/g, '根号开始，$1，根号结束')
  reading = reading.replace(/\\left\(/g, '括号开始')
  reading = reading.replace(/\\right\)/g, '括号结束')
  reading = reading.replace(/\^2/g, '的平方')
  reading = reading.replace(/\^3/g, '的三次方')
  reading = reading.replace(/\^(\d+)/g, '的$1次方')
  reading = reading.replace(/\+/g, '，加')
  reading = reading.replace(/-/g, '，减')
  reading = reading.replace(/\*/g, '，乘')
  reading = reading.replace(/\//g, '，除以')
  reading = reading.replace(/=/g, '，等于')

  return reading
}
