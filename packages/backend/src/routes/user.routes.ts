import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  bindParentStudent,
  unbindParentStudent,
  getParentStudents,
  bindTeacherClass,
  getClassStudents,
} from '../services/user.service'

const router = Router()

router.post('/bind-student', authMiddleware, requireRole('parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { studentCode } = req.body
    if (!studentCode) {
      return res.status(400).json({ error: '请提供学生学号' })
    }
    const result = await bindParentStudent(req.userId!, studentCode)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.delete('/unbind-student/:studentId', authMiddleware, requireRole('parent'), async (req: AuthRequest, res: Response) => {
  try {
    await unbindParentStudent(req.userId!, req.params.studentId)
    res.json({ message: '已解除绑定' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.get('/my-students', authMiddleware, requireRole('parent'), async (req: AuthRequest, res: Response) => {
  try {
    const students = await getParentStudents(req.userId!)
    res.json(students)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.post('/bind-class', authMiddleware, requireRole('teacher'), async (req: AuthRequest, res: Response) => {
  try {
    const { classId } = req.body
    if (!classId) {
      return res.status(400).json({ error: '请提供班级 ID' })
    }
    await bindTeacherClass(req.userId!, classId)
    res.json({ message: '已绑定班级' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.get('/class-students', authMiddleware, requireRole('teacher'), async (req: AuthRequest, res: Response) => {
  try {
    const { classId } = req.query
    if (!classId) {
      return res.status(400).json({ error: '请提供班级 ID' })
    }
    const students = await getClassStudents(classId as string)
    res.json(students)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
