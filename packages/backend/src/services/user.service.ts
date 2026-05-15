import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function bindParentStudent(parentId: string, studentCode: string) {
  const student = await prisma.user.findUnique({ where: { studentCode } })
  if (!student) {
    throw new Error('未找到该学号对应的学生')
  }
  if (student.role !== 'student') {
    throw new Error('该学号不是学生账号')
  }

  const existing = await prisma.parentStudentLink.findUnique({
    where: { parentId_studentId: { parentId, studentId: student.id } },
  })
  if (existing) {
    throw new Error('已绑定该学生')
  }

  return prisma.parentStudentLink.create({
    data: { parentId, studentId: student.id },
    include: { student: { select: { id: true, name: true, studentCode: true } } },
  })
}

export async function unbindParentStudent(parentId: string, studentId: string) {
  const link = await prisma.parentStudentLink.findUnique({
    where: { parentId_studentId: { parentId, studentId } },
  })
  if (!link) {
    throw new Error('未找到绑定关系')
  }

  return prisma.parentStudentLink.delete({
    where: { parentId_studentId: { parentId, studentId } },
  })
}

export async function getParentStudents(parentId: string) {
  return prisma.parentStudentLink.findMany({
    where: { parentId },
    include: { student: { select: { id: true, name: true, studentCode: true } } },
  })
}

export async function bindTeacherClass(teacherId: string, classId: string) {
  return prisma.user.update({
    where: { id: teacherId },
    data: { classId },
  })
}

export async function getClassStudents(classId: string) {
  return prisma.user.findMany({
    where: { classId, role: 'student' },
    select: { id: true, name: true, studentCode: true, email: true },
  })
}

export async function canAccessStudentData(
  accessorId: string,
  accessorRole: string,
  targetStudentId: string
): Promise<boolean> {
  if (accessorId === targetStudentId) return true

  if (accessorRole === 'teacher') {
    const accessor = await prisma.user.findUnique({ where: { id: accessorId } })
    const target = await prisma.user.findUnique({ where: { id: targetStudentId } })
    if (!accessor || !target) return false
    return accessor.classId === target.classId
  }

  if (accessorRole === 'parent') {
    const link = await prisma.parentStudentLink.findUnique({
      where: { parentId_studentId: { parentId: accessorId, studentId: targetStudentId } },
    })
    return !!link
  }

  return false
}

export async function canAccessPaper(accessorId: string, accessorRole: string, paperId: string): Promise<boolean> {
  const paper = await prisma.paper.findUnique({ where: { id: paperId } })
  if (!paper) return false

  if (paper.createdById === accessorId) return true

  if (accessorRole === 'student') {
    return false
  }

  if (accessorRole === 'teacher') {
    const accessor = await prisma.user.findUnique({ where: { id: accessorId } })
    if (!accessor) return false
    const paperCreator = await prisma.user.findUnique({ where: { id: paper.createdById } })
    if (!paperCreator) return false
    return accessor.classId === paperCreator.classId
  }

  return false
}
