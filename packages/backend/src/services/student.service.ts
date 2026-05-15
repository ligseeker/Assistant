import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function getStudentPapers(studentId: string) {
  const student = await prisma.user.findUnique({
    where: { id: studentId },
    include: { studentClasses: true },
  })

  if (!student) {
    throw new Error('学生不存在')
  }

  const classIds = student.studentClasses.map((c) => c.id)

  return prisma.paper.findMany({
    where: {
      status: 'published',
      OR: [
        { assignedTo: { has: studentId } },
        { assignedClasses: { hasSome: classIds } },
      ],
    },
    include: {
      questions: {
        select: { id: true, questionNo: true },
        orderBy: { questionNo: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getPaperForStudent(paperId: string, studentId: string) {
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: {
      questions: {
        include: {
          options: true,
          audioScripts: {
            where: { reviewStatus: 'confirmed' },
            orderBy: { version: 'desc' },
            take: 1,
          },
          audioFiles: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { questionNo: 'asc' },
      },
    },
  })

  if (!paper) {
    throw new Error('试卷不存在')
  }

  if (paper.status !== 'published') {
    throw new Error('试卷未发布')
  }

  const sanitizedQuestions = paper.questions.map((q) => ({
    ...q,
    stem: sanitizeForExam(q.stem),
    options: q.options.map((o) => ({
      ...o,
      content: sanitizeForExam(o.content),
      isCorrect: undefined,
    })),
  }))

  return {
    ...paper,
    questions: sanitizedQuestions,
  }
}

function sanitizeForExam(text: string): string {
  let cleaned = text
  cleaned = cleaned.replace(/答案[：:]\s*[A-D]/gi, '')
  cleaned = cleaned.replace(/参考答案[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/正确答案[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解析[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解题思路[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/提示[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解题提示[：:]?\s*.*$/gm, '')
  return cleaned.trim()
}

export async function saveAnswer(
  studentId: string,
  paperId: string,
  questionId: string,
  answer: string,
  timeSpent: number,
  playCount: number
) {
  return prisma.answerRecord.upsert({
    where: {
      studentId_paperId_questionId: {
        studentId,
        paperId,
        questionId,
      },
    },
    update: {
      answer,
      timeSpent,
      playCount,
      submittedAt: new Date(),
    },
    create: {
      studentId,
      paperId,
      questionId,
      answer,
      timeSpent,
      playCount,
      submittedAt: new Date(),
    },
  })
}

export async function skipQuestion(
  studentId: string,
  paperId: string,
  questionId: string
) {
  return prisma.answerRecord.upsert({
    where: {
      studentId_paperId_questionId: {
        studentId,
        paperId,
        questionId,
      },
    },
    update: {
      skipped: true,
      submittedAt: new Date(),
    },
    create: {
      studentId,
      paperId,
      questionId,
      answer: '',
      skipped: true,
      submittedAt: new Date(),
    },
  })
}

export async function markDifficult(
  studentId: string,
  paperId: string,
  questionId: string
) {
  return prisma.answerRecord.upsert({
    where: {
      studentId_paperId_questionId: {
        studentId,
        paperId,
        questionId,
      },
    },
    update: {
      markedDifficult: true,
    },
    create: {
      studentId,
      paperId,
      questionId,
      answer: '',
      markedDifficult: true,
    },
  })
}

export async function updatePlayCount(
  studentId: string,
  paperId: string,
  questionId: string
) {
  const existing = await prisma.answerRecord.findUnique({
    where: {
      studentId_paperId_questionId: {
        studentId,
        paperId,
        questionId,
      },
    },
  })

  if (existing) {
    return prisma.answerRecord.update({
      where: { id: existing.id },
      data: { playCount: existing.playCount + 1 },
    })
  }

  return prisma.answerRecord.create({
    data: {
      studentId,
      paperId,
      questionId,
      answer: '',
      playCount: 1,
    },
  })
}

export async function submitPaper(studentId: string, paperId: string) {
  const questions = await prisma.question.findMany({
    where: { paperId },
    select: { id: true },
  })

  const answers = await prisma.answerRecord.findMany({
    where: { studentId, paperId },
  })

  const answeredIds = new Set(answers.filter((a) => a.answer && !a.skipped).map((a) => a.questionId))
  const unanswered = questions.filter((q) => !answeredIds.has(q.id))

  for (const q of unanswered) {
    await prisma.answerRecord.upsert({
      where: {
        studentId_paperId_questionId: {
          studentId,
          paperId,
          questionId: q.id,
        },
      },
      update: { submittedAt: new Date() },
      create: {
        studentId,
        paperId,
        questionId: q.id,
        answer: '',
        submittedAt: new Date(),
      },
    })
  }

  return {
    totalQuestions: questions.length,
    answered: answeredIds.size,
    unanswered: unanswered.length,
    submitted: true,
  }
}

export async function getStudentAnswers(studentId: string, paperId: string) {
  return prisma.answerRecord.findMany({
    where: { studentId, paperId },
    include: {
      question: { select: { questionNo: true, type: true } },
    },
    orderBy: { question: { questionNo: 'asc' } },
  })
}

export async function getStudentProgress(studentId: string, paperId: string) {
  const total = await prisma.question.count({ where: { paperId } })
  const answers = await prisma.answerRecord.findMany({
    where: { studentId, paperId },
  })

  const answered = answers.filter((a) => a.answer && !a.skipped).length
  const skipped = answers.filter((a) => a.skipped).length
  const marked = answers.filter((a) => a.markedDifficult).length
  const totalPlayCount = answers.reduce((sum, a) => sum + a.playCount, 0)

  return {
    total,
    answered,
    skipped,
    markedDifficult: marked,
    totalPlayCount,
    progress: total > 0 ? Math.round((answered / total) * 100) : 0,
  }
}
