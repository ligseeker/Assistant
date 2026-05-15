import { PrismaClient } from '@prisma/client'
import { canAccessStudentData } from './user.service'

const prisma = new PrismaClient()

export async function getStudentRecords(studentId: string) {
  return prisma.answerRecord.findMany({
    where: { studentId },
    include: {
      paper: { select: { id: true, title: true } },
      question: { select: { id: true, questionNo: true, type: true } },
    },
    orderBy: { submittedAt: 'desc' },
  })
}

export async function getStudentRecordsForPaper(studentId: string, paperId: string) {
  return prisma.answerRecord.findMany({
    where: { studentId, paperId },
    include: {
      question: { select: { id: true, questionNo: true, type: true } },
    },
    orderBy: { question: { questionNo: 'asc' } },
  })
}

export async function getClassRecords(paperId: string, classId: string) {
  const students = await prisma.user.findMany({
    where: {
      role: 'student',
      studentClasses: { some: { id: classId } },
    },
    select: { id: true, name: true },
  })

  const studentIds = students.map((s) => s.id)

  const records = await prisma.answerRecord.findMany({
    where: {
      studentId: { in: studentIds },
      paperId,
    },
    include: {
      student: { select: { id: true, name: true } },
      question: { select: { id: true, questionNo: true, type: true } },
    },
    orderBy: [{ studentId: 'asc' }, { question: { questionNo: 'asc' } }],
  })

  const totalQuestions = await prisma.question.count({ where: { paperId } })
  const studentStats = students.map((student) => {
    const studentRecords = records.filter((r) => r.studentId === student.id)
    const answered = studentRecords.filter((r) => r.answer && !r.skipped).length
    const skipped = studentRecords.filter((r) => r.skipped).length
    const markedDifficult = studentRecords.filter((r) => r.markedDifficult).length
    const totalPlayCount = studentRecords.reduce((sum, r) => sum + r.playCount, 0)

    return {
      studentId: student.id,
      studentName: student.name,
      totalQuestions,
      answered,
      skipped,
      markedDifficult,
      completionRate: totalQuestions > 0 ? Math.round((answered / totalQuestions) * 100) : 0,
      totalPlayCount,
      records: studentRecords,
    }
  })

  return {
    paperId,
    classId,
    totalStudents: students.length,
    totalQuestions,
    studentStats,
  }
}

export async function getPaperStats(paperId: string) {
  const records = await prisma.answerRecord.findMany({
    where: { paperId },
    include: {
      question: { select: { id: true, questionNo: true } },
    },
  })

  const questionStats = new Map<string, {
    questionNo: string
    totalAttempts: number
    totalPlayCount: number
    skipCount: number
    difficultCount: number
  }>()

  for (const record of records) {
    const qId = record.questionId
    const existing = questionStats.get(qId) || {
      questionNo: record.question.questionNo,
      totalAttempts: 0,
      totalPlayCount: 0,
      skipCount: 0,
      difficultCount: 0,
    }
    existing.totalAttempts++
    existing.totalPlayCount += record.playCount
    if (record.skipped) existing.skipCount++
    if (record.markedDifficult) existing.difficultCount++
    questionStats.set(qId, existing)
  }

  const highFrequencyQuestions = Array.from(questionStats.values())
    .sort((a, b) => b.totalPlayCount - a.totalPlayCount)
    .slice(0, 10)

  const mostSkippedQuestions = Array.from(questionStats.values())
    .sort((a, b) => b.skipCount - a.skipCount)
    .slice(0, 10)

  const mostDifficultQuestions = Array.from(questionStats.values())
    .sort((a, b) => b.difficultCount - a.difficultCount)
    .slice(0, 10)

  const totalStudents = new Set(records.map((r) => r.studentId)).size
  const totalPlayCount = records.reduce((sum, r) => sum + r.playCount, 0)

  return {
    paperId,
    totalStudents,
    totalRecords: records.length,
    totalPlayCount,
    highFrequencyQuestions,
    mostSkippedQuestions,
    mostDifficultQuestions,
  }
}

export async function deleteRecord(recordId: string, deleterId: string, deleterRole: string) {
  const record = await prisma.answerRecord.findUnique({
    where: { id: recordId },
    include: { student: true },
  })

  if (!record) {
    throw new Error('记录不存在')
  }

  if (deleterRole === 'student' && record.studentId !== deleterId) {
    throw new Error('学生只能删除自己的记录')
  }

  if (deleterRole === 'parent') {
    const hasAccess = await canAccessStudentData(deleterId, record.studentId)
    if (!hasAccess) {
      throw new Error('无权删除此记录')
    }
  }

  if (deleterRole === 'teacher') {
    const teacher = await prisma.user.findUnique({
      where: { id: deleterId },
      include: { teacherClasses: true },
    })
    if (!teacher) {
      throw new Error('教师不存在')
    }
    const classIds = teacher.teacherClasses.map((c) => c.id)
    const studentInClass = await prisma.user.findFirst({
      where: {
        id: record.studentId,
        studentClasses: { some: { id: { in: classIds } } },
      },
    })
    if (!studentInClass) {
      throw new Error('无权删除此记录')
    }
  }

  return prisma.answerRecord.delete({ where: { id: recordId } })
}

export async function getParentChildRecords(parentId: string, paperId?: string) {
  const links = await prisma.parentStudentLink.findMany({
    where: { parentId },
    include: {
      student: { select: { id: true, name: true } },
    },
  })

  const childIds = links.map((l) => l.studentId)

  const where: any = { studentId: { in: childIds } }
  if (paperId) {
    where.paperId = paperId
  }

  const records = await prisma.answerRecord.findMany({
    where,
    include: {
      paper: { select: { id: true, title: true } },
      question: { select: { id: true, questionNo: true, type: true } },
    },
    orderBy: { submittedAt: 'desc' },
  })

  const childRecords = links.map((link) => {
    const childAnswers = records.filter((r) => r.studentId === link.studentId)
    return {
      studentId: link.studentId,
      studentName: link.student.name,
      totalRecords: childAnswers.length,
      records: childAnswers,
    }
  })

  return childRecords
}
