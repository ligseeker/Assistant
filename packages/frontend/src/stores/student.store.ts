import { create } from 'zustand'
import axios from 'axios'

interface Question {
  id: string
  questionNo: string
  type: string
  stem: string
  options: { id: string; label: string; content: string }[]
  audioScripts: { id: string; content: string }[]
  audioFiles: { id: string; fileName: string; duration: number }[]
}

interface Paper {
  id: string
  title: string
  questions: Question[]
}

interface AnswerRecord {
  questionId: string
  answer: string
  timeSpent: number
  playCount: number
  skipped: boolean
  markedDifficult: boolean
}

interface StudentState {
  papers: Paper[]
  currentPaper: Paper | null
  currentQuestionIndex: number
  answers: Map<string, AnswerRecord>
  isPlaying: boolean
  loading: boolean
  error: string | null

  fetchPapers: () => Promise<void>
  fetchPaper: (paperId: string) => Promise<void>
  setCurrentQuestion: (index: number) => void
  nextQuestion: () => void
  prevQuestion: () => void
  saveAnswer: (paperId: string, questionId: string, answer: string, timeSpent: number) => Promise<void>
  skipQuestion: (paperId: string, questionId: string) => Promise<void>
  markDifficult: (paperId: string, questionId: string) => Promise<void>
  updatePlayCount: (paperId: string, questionId: string) => Promise<void>
  submitPaper: (paperId: string) => Promise<{ totalQuestions: number; answered: number; unanswered: number }>
  setPlaying: (playing: boolean) => void
  getCurrentQuestion: () => Question | null
}

export const useStudentStore = create<StudentState>((set, get) => ({
  papers: [],
  currentPaper: null,
  currentQuestionIndex: 0,
  answers: new Map(),
  isPlaying: false,
  loading: false,
  error: null,

  fetchPapers: async () => {
    set({ loading: true, error: null })
    try {
      const response = await axios.get('/api/student/papers')
      set({ papers: response.data, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  fetchPaper: async (paperId: string) => {
    set({ loading: true, error: null })
    try {
      const response = await axios.get(`/api/student/paper/${paperId}`)
      set({
        currentPaper: response.data,
        currentQuestionIndex: 0,
        answers: new Map(),
        loading: false,
      })
    } catch (error: any) {
      set({ error: error.message, loading: false })
    }
  },

  setCurrentQuestion: (index: number) => {
    const { currentPaper } = get()
    if (currentPaper && index >= 0 && index < currentPaper.questions.length) {
      set({ currentQuestionIndex: index })
    }
  },

  nextQuestion: () => {
    const { currentPaper, currentQuestionIndex } = get()
    if (currentPaper && currentQuestionIndex < currentPaper.questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 })
    }
  },

  prevQuestion: () => {
    const { currentQuestionIndex } = get()
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 })
    }
  },

  saveAnswer: async (paperId: string, questionId: string, answer: string, timeSpent: number) => {
    try {
      const current = get().answers.get(questionId)
      const playCount = current?.playCount || 0
      await axios.post('/api/student/answer', { paperId, questionId, answer, timeSpent, playCount })
      const newAnswers = new Map(get().answers)
      newAnswers.set(questionId, {
        questionId,
        answer,
        timeSpent,
        playCount,
        skipped: false,
        markedDifficult: current?.markedDifficult || false,
      })
      set({ answers: newAnswers })
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  skipQuestion: async (paperId: string, questionId: string) => {
    try {
      await axios.post('/api/student/skip', { paperId, questionId })
      const newAnswers = new Map(get().answers)
      const current = newAnswers.get(questionId)
      newAnswers.set(questionId, {
        questionId,
        answer: '',
        timeSpent: current?.timeSpent || 0,
        playCount: current?.playCount || 0,
        skipped: true,
        markedDifficult: current?.markedDifficult || false,
      })
      set({ answers: newAnswers })
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  markDifficult: async (paperId: string, questionId: string) => {
    try {
      await axios.post('/api/student/mark-difficult', { paperId, questionId })
      const newAnswers = new Map(get().answers)
      const current = newAnswers.get(questionId)
      newAnswers.set(questionId, {
        questionId,
        answer: current?.answer || '',
        timeSpent: current?.timeSpent || 0,
        playCount: current?.playCount || 0,
        skipped: current?.skipped || false,
        markedDifficult: true,
      })
      set({ answers: newAnswers })
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  updatePlayCount: async (paperId: string, questionId: string) => {
    try {
      await axios.post('/api/student/play', { paperId, questionId })
      const newAnswers = new Map(get().answers)
      const current = newAnswers.get(questionId)
      newAnswers.set(questionId, {
        questionId,
        answer: current?.answer || '',
        timeSpent: current?.timeSpent || 0,
        playCount: (current?.playCount || 0) + 1,
        skipped: current?.skipped || false,
        markedDifficult: current?.markedDifficult || false,
      })
      set({ answers: newAnswers })
    } catch (error: any) {
      set({ error: error.message })
    }
  },

  submitPaper: async (paperId: string) => {
    try {
      const response = await axios.post(`/api/student/submit/${paperId}`)
      return response.data
    } catch (error: any) {
      set({ error: error.message })
      throw error
    }
  },

  setPlaying: (playing: boolean) => {
    set({ isPlaying: playing })
  },

  getCurrentQuestion: () => {
    const { currentPaper, currentQuestionIndex } = get()
    if (!currentPaper) return null
    return currentPaper.questions[currentQuestionIndex] || null
  },
}))
