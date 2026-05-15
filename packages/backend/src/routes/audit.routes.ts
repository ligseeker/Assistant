import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import { getAuditLogs } from '../services/audit.service'
import {
  deletePaperData,
  deleteStudentData,
  exportPaperData,
  exportStudentData,
} from '../services/data-protection.service'

const router = Router()

// Get audit logs (teacher only)
router.get('/logs', authMiddleware, requireRole('teacher'), async (req: AuthRequest, res: Response) => {
  try {
    const { actorId, targetType, targetId, action, startDate, endDate, limit, offset } = req.query
    const filters: any = {}
    if (actorId) filters.actorId = actorId as string
    if (targetType) filters.targetType = targetType as string
    if (targetId) filters.targetId = targetId as string
    if (action) filters.action = action as string
    if (startDate) filters.startDate = new Date(startDate as string)
    if (endDate) filters.endDate = new Date(endDate as string)
    if (limit) filters.limit = parseInt(limit as string)
    if (offset) filters.offset = parseInt(offset as string)

    const result = await getAuditLogs(filters)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Delete paper and all related data
router.delete('/paper/:paperId', authMiddleware, requireRole('teacher'), async (req: AuthRequest, res: Response) => {
  try {
    const result = await deletePaperData(req.params.paperId, req.userId!)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Delete student data
router.delete('/student/:studentId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const result = await deleteStudentData(req.params.studentId, req.userId!)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Export paper data
router.get('/export/paper/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const data = await exportPaperData(req.params.paperId, req.userId!)
    res.json(data)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Export student data
router.get('/export/student/:studentId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const data = await exportStudentData(req.params.studentId, req.userId!)
    res.json(data)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
