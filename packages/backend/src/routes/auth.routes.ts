import { Router, Request, Response } from 'express'
import { register, login, registerSchema, loginSchema } from '../services/auth.service'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()

router.post('/register', async (req: Request, res: Response) => {
  try {
    const input = registerSchema.parse(req.body)
    const result = await register(input)
    res.status(201).json(result)
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message })
    }
    res.status(400).json({ error: error.message })
  }
})

router.post('/login', async (req: Request, res: Response) => {
  try {
    const input = loginSchema.parse(req.body)
    const result = await login(input)
    res.json(result)
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message })
    }
    res.status(400).json({ error: error.message })
  }
})

router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  res.json({ userId: req.userId, role: req.userRole })
})

export default router
