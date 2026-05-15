import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  getStudentRecords,
  getStudentRecordsForPaper,
  getClassRecords,
  getPaperStats,
  deleteRecord,
  getParentChildRecords,
} from '../services/answer-record.service'

const router = Router()

// Get student's own records
router.get('/my-records', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const records = await getStudentRecords(req.userId!)
    res.json(records)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get student's records for a specific paper
router.get('/my-records/:paperId', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const records = await getStudentRecordsForPaper(req.userId!, req.params.paperId)
    res.json(records)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get class records for a paper (teacher only)
router.get('/class/:classId/paper/:paperId', authMiddleware, requireRole('teacher'), async (req: AuthRequest, res: Response) => {
  try {
    const records = await getClassRecords(req.params.paperId, req.params.classId)
    res.json(records)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get paper statistics (teacher only)
router.get('/stats/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const stats = await getPaperStats(req.params.paperId)
    res.json(stats)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get parent's children records
router.get('/children', authMiddleware, requireRole('parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { paperId } = req.query
    const records = await getParentChildRecords(req.userId!, paperId as string | undefined)
    res.json(records)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Delete a record (teacher/parent)
router.delete('/:id', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    await deleteRecord(req.params.id, req.userId!, req.userRole!)
    res.json({ success: true, message: '记录已删除' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
