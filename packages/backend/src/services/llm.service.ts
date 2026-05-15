import { QuestionType } from '@prisma/client'

export interface LlmStructuredQuestion {
  questionNo: string
  type: string
  stem: string
  options: { label: string; content: string }[]
}

export async function structureQuestions(text: string): Promise<LlmStructuredQuestion[]> {
  // This is a placeholder for actual LLM integration
  // In production, this would call GPT-4, Claude, or a domestic LLM

  // Simulate LLM processing
  // In real implementation, this would:
  // 1. Send text to LLM with a structured prompt
  // 2. Parse the JSON response
  // 3. Validate and return structured questions

  return [
    {
      questionNo: '1',
      type: 'single_choice',
      stem: 'LLM processing placeholder - integrate with GPT-4/Claude/domestic LLM',
      options: [
        { label: 'A', content: '选项 A' },
        { label: 'B', content: '选项 B' },
        { label: 'C', content: '选项 C' },
        { label: 'D', content: '选项 D' },
      ],
    },
  ]
}

export async function detectAnswerLeak(text: string): Promise<boolean> {
  // Check if text contains answer indicators
  const answerPatterns = [
    /答案[：:]\s*[A-D]/i,
    /参考答案/i,
    /正确答案/i,
    /解析[：:]/i,
    /解题思路/i,
    /提示[：:]/i,
  ]

  return answerPatterns.some((pattern) => pattern.test(text))
}

export async function removeAnswerContent(text: string): Promise<string> {
  // Remove answer-related content from text
  let cleaned = text

  // Remove answer indicators
  cleaned = cleaned.replace(/答案[：:]\s*[A-D]/gi, '')
  cleaned = cleaned.replace(/参考答案[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/正确答案[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解析[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/解题思路[：:]?\s*.*$/gm, '')
  cleaned = cleaned.replace(/提示[：:]?\s*.*$/gm, '')

  return cleaned.trim()
}

export function mapQuestionType(llmType: string): QuestionType {
  const typeMap: Record<string, QuestionType> = {
    single_choice: 'single_choice',
    multiple_choice: 'multiple_choice',
    true_false: 'true_false',
    fill_in_blank: 'fill_in_blank',
    short_answer: 'short_answer',
    calculation: 'calculation',
    reading_comprehension: 'reading_comprehension',
    essay: 'essay',
  }

  return typeMap[llmType] || 'short_answer'
}
