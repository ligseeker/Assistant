import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  getAudioScript,
  getQuestionScripts,
  updateAudioScript,
  confirmAudioScript,
} from '../services/script.service'

const router = Router()

router.get('/question/:questionId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const scripts = await getQuestionScripts(req.params.questionId)
    res.json(scripts)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const script = await getAudioScript(req.params.id)
    if (!script) {
      return res.status(404).json({ error: '听题稿不存在' })
    }
    res.json(script)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.put('/:id', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { content } = req.body
    if (!content) {
      return res.status(400).json({ error: '请提供听题稿内容' })
    }
    const script = await updateAudioScript(req.params.id, content)
    res.json(script)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.post('/:id/confirm', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const script = await confirmAudioScript(req.params.id, req.userId!)
    res.json(script)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
