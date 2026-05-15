import { Router, Response } from 'express'
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth'
import {
  generateQuestionAudio,
  generatePaperAudio,
  getQuestionAudioFiles,
  getPaperAudioFiles,
  deleteAudioFile,
  regenerateAudio,
  exportAudioFile,
  exportPaperAudio,
} from '../services/tts.service'

const router = Router()

// Generate audio for a single question
router.post('/generate/question/:questionId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { scriptId, voice, rate, pitch } = req.body
    if (!scriptId) {
      return res.status(400).json({ error: '请提供听题稿 ID' })
    }
    const audioFile = await generateQuestionAudio(req.params.questionId, scriptId, { voice, rate, pitch })
    res.json(audioFile)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Generate audio for entire paper
router.post('/generate/paper/:paperId', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { voice, rate, pitch } = req.body
    const audioFiles = await generatePaperAudio(req.params.paperId, { voice, rate, pitch })
    res.json(audioFiles)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get audio files for a question
router.get('/question/:questionId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const audioFiles = await getQuestionAudioFiles(req.params.questionId)
    res.json(audioFiles)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get audio files for a paper
router.get('/paper/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const audioFiles = await getPaperAudioFiles(req.params.paperId)
    res.json(audioFiles)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Delete an audio file
router.delete('/:id', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    await deleteAudioFile(req.params.id)
    res.json({ success: true, message: '音频文件已删除' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Regenerate an audio file
router.post('/:id/regenerate', authMiddleware, requireRole('teacher', 'parent'), async (req: AuthRequest, res: Response) => {
  try {
    const { voice, rate, pitch } = req.body
    const audioFile = await regenerateAudio(req.params.id, { voice, rate, pitch })
    res.json(audioFile)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Export single audio file
router.get('/:id/export', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await exportAudioFile(req.params.id)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Export all audio files for a paper as ZIP
router.get('/export/paper/:paperId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await exportPaperAudio(req.params.paperId)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router
