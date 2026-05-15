import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  getStudentPapers,
  getPaperForStudent,
  saveAnswer,
  skipQuestion,
  markDifficult,
  updatePlayCount,
  submitPaper,
  getStudentAnswers,
  getStudentProgress,
} from '../services/student.service'

const router = Router()

// Get list of published papers for student
router.get('/papers', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const papers = await getStudentPapers(req.userId!)
    res.json(papers)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get paper details for student (exam mode - no answers)
router.get('/paper/:paperId', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const paper = await getPaperForStudent(req.params.paperId, req.userId!)
    res.json(paper)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Save answer for a question
router.post('/answer', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { paperId, questionId, answer, timeSpent, playCount } = req.body
    if (!paperId || !questionId || answer === undefined) {
      return res.status(400).json({ error: '请提供完整的答题信息' })
    }
    const record = await saveAnswer(req.userId!, paperId, questionId, answer, timeSpent || 0, playCount || 0)
    res.json(record)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Skip a question
router.post('/skip', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { paperId, questionId } = req.body
    if (!paperId || !questionId) {
      return res.status(400).json({ error: '请提供试卷和题目信息' })
    }
    const record = await skipQuestion(req.userId!, paperId, questionId)
    res.json(record)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Mark question as difficult
router.post('/mark-difficult', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { paperId, questionId } = req.body
    if (!paperId || !questionId) {
      return res.status(400).json({ error: '请提供试卷和题目信息' })
    }
    const record = await markDifficult(req.userId!, paperId, questionId)
    res.json(record)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Update play count for a question
router.post('/play', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const { paperId, questionId } = req.body
    if (!paperId || !questionId) {
      return res.status(400).json({ error: '请提供试卷和题目信息' })
    }
    const record = await updatePlayCount(req.userId!, paperId, questionId)
    res.json(record)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Submit paper
router.post('/submit/:paperId', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const result = await submitPaper(req.userId!, req.params.paperId)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get student's answers for a paper
router.get('/answers/:paperId', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const answers = await getStudentAnswers(req.userId!, req.params.paperId)
    res.json(answers)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get student's progress for a paper
router.get('/progress/:paperId', authMiddleware, requireRole('student'), async (req: AuthRequest, res: Response) => {
  try {
    const progress = await getStudentProgress(req.userId!, req.params.paperId)
    res.json(progress)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
