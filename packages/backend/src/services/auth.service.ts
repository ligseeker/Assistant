import { PrismaClient, UserRole } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'

const prisma = new PrismaClient()

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production'
const JWT_EXPIRES_IN = '7d'

export const registerSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少 6 位'),
  name: z.string().min(1, '姓名不能为空'),
  role: z.enum(['student', 'teacher', 'parent']),
  studentCode: z.string().optional(),
  classId: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    throw new Error('该邮箱已注册')
  }

  if (input.role === 'student' && input.studentCode) {
    const existingCode = await prisma.user.findUnique({ where: { studentCode: input.studentCode } })
    if (existingCode) {
      throw new Error('该学号已被使用')
    }
  }

  const passwordHash = await bcrypt.hash(input.password, 10)

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      role: input.role as UserRole,
      studentCode: input.studentCode,
      classId: input.classId,
    },
  })

  const token = generateToken(user.id, user.role)

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studentCode: user.studentCode,
      classId: user.classId,
    },
    token,
  }
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  if (!user) {
    throw new Error('邮箱或密码错误')
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash)
  if (!valid) {
    throw new Error('邮箱或密码错误')
  }

  const token = generateToken(user.id, user.role)

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studentCode: user.studentCode,
      classId: user.classId,
    },
    token,
  }
}

export function generateToken(userId: string, role: UserRole): string {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function verifyToken(token: string): { userId: string; role: UserRole } {
  return jwt.verify(token, JWT_SECRET) as { userId: string; role: UserRole }
}
