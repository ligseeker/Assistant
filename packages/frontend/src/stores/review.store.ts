import { create } from 'zustand'
import axios from 'axios'

interface Question {
  id: string
  questionNo: string
  type: string
  stem: string
  reviewStatus: string
  options: { id: string; label: string; content: string }[]
  formulas: { id: string; latex: string; simpleReading: string; detailedReading: string }[]
  audioScripts: { id: string; content: string }[]
  riskFlags: { id: string; riskType: string; description: string }[]
}

interface ReviewProgress {
  total: number
  confirmed: number
  rejected: number
  skipped: number
  pending: number
  flagged: number
  reviewed: number
  isComplete: boolean
}

interface ReviewLog {
  id: string
  action: string
  previousStatus: string
  reason: string | null
  createdAt: string
  reviewer: { id: string; name: string; role: string }
}

interface ReviewState {
  questions: Question[]
  progress: ReviewProgress | null
  logs: ReviewLog[]
  selectedQuestionId: string | null
  loading: boolean
  error: string | null

  fetchQuestions: (paperId: string) => Promise<void>
  fetchProgress: (paperId: string) => Promise<void>
  fetchLogs: (paperId: string) => Promise<void>
  confirmQuestion: (questionId: string) => Promise<void>
  rejectQuestion: (questionId: string, reason: string) => Promise<void>
  skipQuestion: (questionId: string) => Promise<void>
  selectQuestion: (questionId: string | null) => void
  canPublish: (paperId: string) => Promise<boolean>
  canGenerateAudio: (paperId: string) => Promise<boolean>
  publishPaper: (paperId: string) => Promise<void>
}

export const useReviewStore = create<ReviewState>((set, get) => ({
  questions: [],
  progress: null,
  logs: [],
  selectedQuestionId: null,
  loading: false,
  error: null,

  fetchQuestions: async (paperId: string) => {
    set({ loading: true, error: null })
    try {
      const response = await axios.get(`/api/review/paper/${paperId}`)
      set({ questions: response.data, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  fetchProgress: async (paperId: string) => {
    try {
      const response = await axios.get(`/api/review/progress/${paperId}`)
      set({ progress: response.data })
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  fetchLogs: async (paperId: string) => {
    try {
      const response = await axios.get(`/api/review/logs/${paperId}`)
      set({ logs: response.data })
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  confirmQuestion: async (questionId: string) => {
    try {
      await axios.post(`/api/review/question/${questionId}/confirm`)
      const paperId = get().questions[0]?.paperId
      if (paperId) {
        await get().fetchQuestions(paperId)
        await get().fetchProgress(paperId)
        await get().fetchLogs(paperId)
      }
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  rejectQuestion: async (questionId: string, reason: string) => {
    try {
      await axios.post(`/api/review/question/${questionId}/reject`, { reason })
      const paperId = get().questions[0]?.paperId
      if (paperId) {
        await get().fetchQuestions(paperId)
        await get().fetchProgress(paperId)
        await get().fetchLogs(paperId)
      }
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  skipQuestion: async (questionId: string) => {
    try {
      await axios.post(`/api/review/question/${questionId}/skip`)
      const paperId = get().questions[0]?.paperId
      if (paperId) {
        await get().fetchQuestions(paperId)
        await get().fetchProgress(paperId)
        await get().fetchLogs(paperId)
      }
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  selectQuestion: (questionId: string | null) => {
    set({ selectedQuestionId: questionId })
  },

  canPublish: async (paperId: string) => {
    try {
      const response = await axios.get(`/api/review/can-publish/${paperId}`)
      return response.data.canPublish
    } catch {
      return false
    }
  },

  canGenerateAudio: async (paperId: string) => {
    try {
      const response = await axios.get(`/api/review/can-generate-audio/${paperId}`)
      return response.data.canGenerate
    } catch {
      return false
    }
  },

  publishPaper: async (paperId: string) => {
    try {
      await axios.post(`/api/review/publish/${paperId}`)
    } catch (error: any) {
      set({ error: error.message })
      throw error
    }
  },
}))
