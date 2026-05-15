import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  getReviewQuestions,
  confirmQuestion,
  rejectQuestion,
  skipQuestion,
  getReviewLogs,
  getReviewProgress,
  canPublishPaper,
  canGenerateAudio,
} from '../services/review.service'
import { updatePaperStatus } from '../services/paper.service'

const router = Router()

// Get all questions for review
router.get('/paper/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const questions = await getReviewQuestions(req.params.paperId)
    res.json(questions)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get review progress
router.get('/progress/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const progress = await getReviewProgress(req.params.paperId)
    res.json(progress)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get review logs
router.get('/logs/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const logs = await getReviewLogs(req.params.paperId)
    res.json(logs)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Confirm a question
router.post('/question/:questionId/confirm', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const question = await confirmQuestion(req.params.questionId, req.userId!)
    res.json(question)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Reject a question
router.post('/question/:questionId/reject', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { reason } = req.body
    if (!reason) {
      return res.status(400).json({ error: '请提供拒绝原因' })
    }
    const question = await rejectQuestion(req.params.questionId, req.userId!, reason)
    res.json(question)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Skip a question
router.post('/question/:questionId/skip', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const question = await skipQuestion(req.params.questionId, req.userId!)
    res.json(question)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Check if paper can be published
router.get('/can-publish/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const canPublish = await canPublishPaper(req.params.paperId)
    res.json({ canPublish })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Check if paper can generate audio
router.get('/can-generate-audio/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const canGenerate = await canGenerateAudio(req.params.paperId)
    res.json({ canGenerate })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Publish paper (only if all questions reviewed)
router.post('/publish/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const canPublish = await canPublishPaper(req.params.paperId)
    if (!canPublish) {
      return res.status(400).json({ error: '所有题目必须经过校对后才能发布' })
    }
    await updatePaperStatus(req.params.paperId, 'published')
    res.json({ success: true, message: '试卷已发布' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
