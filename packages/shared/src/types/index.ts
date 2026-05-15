export type UserRole = 'student' | 'teacher' | 'parent'

export type PaperStatus =
  | 'uploaded'
  | 'parsing'
  | 'structuring'
  | 'formula_processing'
  | 'script_generating'
  | 'risk_checking'
  | 'waiting_review'
  | 'generating_audio'
  | 'completed'
  | 'processing_failed'

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'fill_in_blank'
  | 'short_answer'
  | 'calculation'
  | 'reading_comprehension'
  | 'essay'

export type ReviewStatus = 'pending' | 'flagged' | 'confirmed' | 'rejected' | 'skipped'

export type RiskType =
  | 'ocr_low_confidence'
  | 'formula_detected'
  | 'options_incomplete'
  | 'answer_leak_risk'
  | 'image_question_detected'
  | 'table_detected'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  studentCode?: string
  classId?: string
  createdAt: string
}

export interface Paper {
  id: string
  title: string
  subject?: string
  grade?: string
  fileName: string
  fileType: string
  fileSize: number
  pageCount?: number
  ocrConfidence?: number
  status: PaperStatus
  createdById: string
  createdAt: string
  questionCount?: number
}

export interface Question {
  id: string
  paperId: string
  questionNo: string
  type: QuestionType
  stem: string
  reviewStatus: ReviewStatus
  options: QuestionOption[]
  formulas: Formula[]
}

export interface QuestionOption {
  id: string
  label: string
  content: string
}

export interface Formula {
  id: string
  questionId: string
  originalLatex?: string
  simpleReading?: string
  detailedReading?: string
  reviewStatus: ReviewStatus
}

export interface AudioScript {
  id: string
  questionId: string
  content: string
  version: number
  reviewStatus: ReviewStatus
}

export interface AudioFile {
  id: string
  questionId?: string
  paperId?: string
  audioType: string
  fileUrl: string
  duration?: number
  voice?: string
  speed?: number
  createdAt: string
}

export interface AnswerRecord {
  id: string
  studentId: string
  paperId: string
  questionId: string
  answer?: string
  isSubmitted: boolean
  playCount: number
  durationSeconds: number
  markedUnknown: boolean
  skipped: boolean
  submittedAt?: string
}

export interface RiskFlag {
  id: string
  paperId: string
  questionId?: string
  riskType: RiskType
  description: string
  resolved: boolean
  createdAt: string
}

export interface AgentTask {
  id: string
  paperId: string
  taskType: string
  status: string
  currentStep?: string
  errorMessage?: string
  createdAt: string
}
