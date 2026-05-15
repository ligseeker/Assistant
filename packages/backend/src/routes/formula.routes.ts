import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  getFormula,
  getQuestionFormulas,
  updateFormulaReading,
  confirmFormula,
} from '../services/formula.service'

const router = Router()

router.get('/question/:questionId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const formulas = await getQuestionFormulas(req.params.questionId)
    res.json(formulas)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const formula = await getFormula(req.params.id)
    if (!formula) {
      return res.status(404).json({ error: '公式不存在' })
    }
    res.json(formula)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.put('/:id', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { simpleReading, detailedReading } = req.body
    const formula = await updateFormulaReading(req.params.id, simpleReading, detailedReading)
    res.json(formula)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.post('/:id/confirm', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const formula = await confirmFormula(req.params.id, req.userId!)
    res.json(formula)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
