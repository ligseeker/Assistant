import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../services/auth.service'
import { UserRole } from '@prisma/client'

export interface AuthRequest extends Request {
  userId?: string
  userRole?: UserRole
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录，请先登录' })
  }

  const token = authHeader.slice(7)
  try {
    const payload = verifyToken(token)
    req.userId = payload.userId
    req.userRole = payload.role
    next()
  } catch {
    return res.status(401).json({ error: '登录已过期，请重新登录' })
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return res.status(403).json({ error: '您没有执行此操作的权限' })
    }
    next()
  }
}
