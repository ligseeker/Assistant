import { PrismaClient, QuestionType, ReviewStatus } from '@prisma/client'

const prisma = new PrismaClient()

export async function createAudioScript(
  questionId: string,
  content: string,
  version: number = 1
) {
  return prisma.audioScript.create({
    data: {
      questionId,
      content,
      version,
      reviewStatus: 'pending',
    },
  })
}

export async function getAudioScript(scriptId: string) {
  return prisma.audioScript.findUnique({
    where: { id: scriptId },
  })
}

export async function getQuestionScripts(questionId: string) {
  return prisma.audioScript.findMany({
    where: { questionId },
    orderBy: { version: 'desc' },
  })
}

export async function updateAudioScript(scriptId: string, content: string) {
  return prisma.audioScript.update({
    where: { id: scriptId },
    data: { content },
  })
}

export async function confirmAudioScript(scriptId: string, reviewerId: string) {
  return prisma.audioScript.update({
    where: { id: scriptId },
    data: {
      reviewStatus: 'confirmed',
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    },
  })
}

export async function deleteAudioScript(scriptId: string) {
  return prisma.audioScript.delete({ where: { id: scriptId } })
}

export function generateAudioScript(
  questionNo: string,
  type: QuestionType,
  stem: string,
  options?: { label: string; content: string }[]
): string {
  let script = ''

  // Add question number and type
  switch (type) {
    case 'single_choice':
      script += `第 ${questionNo} 题，单项选择题。`
      break
    case 'multiple_choice':
      script += `第 ${questionNo} 题，多项选择题。`
      break
    case 'true_false':
      script += `第 ${questionNo} 题，判断题。`
      break
    case 'fill_in_blank':
      script += `第 ${questionNo} 题，填空题。`
      break
    case 'short_answer':
      script += `第 ${questionNo} 题，简答题。`
      break
    case 'calculation':
      script += `第 ${questionNo} 题，计算题。`
      break
    case 'reading_comprehension':
      script += `第 ${questionNo} 题，阅读理解题。`
      break
    case 'essay':
      script += `第 ${questionNo} 题，作文题。`
      break
    default:
      script += `第 ${questionNo} 题。`
  }

  // Add stem
  script += `题目：${stem}`

  // Add options for choice questions
  if (options && options.length > 0 && (type === 'single_choice' || type === 'multiple_choice')) {
    for (const opt of options) {
      script += `选项 ${opt.label}：${opt.content}。`
    }

    if (type === 'single_choice') {
      script += `请选择 A、B、C 或 D。`
    } else {
      script += `请选择所有正确选项。`
    }
  }

  // Add instruction for true/false
  if (type === 'true_false') {
    script += `请判断正确或错误。`
  }

  // Add instruction for fill in blank
  if (type === 'fill_in_blank') {
    script += `请填写答案。`
  }

  return script
}

export async function detectAnswerInScript(script: string): Promise<boolean> {
  const answerPatterns = [
    /答案[：:]\s*[A-D]/i,
    /参考答案/i,
    /正确答案/i,
    /解析[：:]/i,
    /解题思路/i,
    /提示[：:]/i,
  ]

  return answerPatterns.some((pattern) => pattern.test(script))
}

export async function cleanScriptFromAnswers(script: string): Promise<string> {
  let cleaned = script

  cleaned = cleaned.replace(/答案[：:]\s*[A-D]/gi, '')
  cleaned = cleaned.replace(/参考答案[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/正确答案[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解析[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解题思路[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/提示[：:]?\s*.*$/gm, '')

  return cleaned.trim()
}
