import { Router, Response } from 'express'
import multer from 'multer'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import { createPaper, getPaper, getUserPapers, deletePaper } from '../services/paper.service'
import { storageConfig } from '../config/storage'
import { taskQueue } from '../config/queue'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const storage = multer.diskStorage({
  destination: storageConfig.fileStoragePath,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${uuidv4()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: storageConfig.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (storageConfig.allowedFileTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('不支持的文件格式'))
    }
  },
})

const router = Router()

router.post(
  '/upload',
  authMiddleware,
  requireRole('teacher', 'parent'),
  upload.single('file'),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: '请上传文件' })
      }

      const { title, subject, grade } = req.body
      const paper = await createPaper(req.userId!, req.file, title, subject, grade)

      // Create agent task and add to queue
      const agentTask = await prisma.agentTask.create({
        data: {
          paperId: paper.id,
          taskType: 'parse_document',
          status: 'pending',
        },
      })

      await taskQueue.add('parse_document', {
        paperId: paper.id,
        taskId: agentTask.id,
      })

      res.status(201).json(paper)
    } catch (error: any) {
      res.status(400).json({ error: error.message })
    }
  }
)

router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const papers = await getUserPapers(req.userId!)
    res.json(papers)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const paper = await getPaper(req.params.id)
    if (!paper) {
      return res.status(404).json({ error: '试卷不存在' })
    }
    res.json(paper)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

router.delete('/:id', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    await deletePaper(req.params.id)
    res.json({ message: '试卷已删除' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
