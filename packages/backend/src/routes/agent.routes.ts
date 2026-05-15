import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  startAgentWorkflow,
  getAgentTaskStatus,
  getPaperAgentTasks,
  retryAgentTask,
  manualTakeover,
} from '../agents/orchestrator'
import { getPaperRiskFlags } from '../services/risk.service'

const router = Router()

// Start agent workflow for a paper
router.post('/start/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const agentTask = await startAgentWorkflow(req.params.paperId)
    res.json(agentTask)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get agent task status with progress
router.get('/task/:taskId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const status = await getAgentTaskStatus(req.params.taskId)
    res.json(status)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get all agent tasks for a paper
router.get('/paper/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const tasks = await getPaperAgentTasks(req.params.paperId)
    res.json(tasks)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get risk flags for a paper
router.get('/risks/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const risks = await getPaperRiskFlags(req.params.paperId)
    res.json(risks)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Retry a failed agent task
router.post('/retry/:taskId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const task = await retryAgentTask(req.params.taskId)
    res.json(task)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Manual takeover - stop agent and move to waiting_review
router.post('/takeover/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const result = await manualTakeover(req.params.paperId, req.userId!)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
