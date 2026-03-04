import type { Question } from '@/types'

/**
 * Validates and checks if an answer is correct based on question type
 */
export function checkAnswer(question: Question, userAnswer: any): boolean {
  if (question.type === 'multipleChoice') {
    return userAnswer === (question as any).correctAnswerIndex
  } else if (question.type === 'trueOrFalse') {
    return userAnswer === (question as any).correctAnswer
  } else if (question.type === 'shortText') {
    const acceptedAnswers = (question as any).acceptedAnswers || []
    const caseSensitive = (question as any).caseSensitive ?? false
    const exactMatch = (question as any).exactMatch ?? false

    if (!userAnswer || typeof userAnswer !== 'string') return false

    const normalizedInput = caseSensitive ? userAnswer : userAnswer.toLowerCase().trim()

    return acceptedAnswers.some((accepted: string) => {
      const normalizedAccepted = caseSensitive ? accepted : accepted.toLowerCase().trim()
      return exactMatch ? normalizedInput === normalizedAccepted : normalizedInput.includes(normalizedAccepted)
    })
  } else if (question.type === 'matching') {
    const pairs = (question as any).pairs || []
    if (!Array.isArray(userAnswer) || userAnswer.length !== pairs.length) {
      return false
    }

    return userAnswer.every((selected: string, index: number) => {
      return selected === pairs[index].id
    })
  }

  return false
}

/**
 * Validates if an answer is complete and can be submitted
 */
export function isAnswerComplete(question: Question, userAnswer: any): boolean {
  if (userAnswer === null || userAnswer === undefined) return false

  if (question.type === 'shortText') {
    return typeof userAnswer === 'string' && userAnswer.trim().length > 0
  }

  if (question.type === 'matching') {
    return Array.isArray(userAnswer) && userAnswer.every((a) => a && a.length > 0)
  }

  return true
}

/**
 * Formats answer for display/storage
 */
export function formatAnswer(question: Question, userAnswer: any): string {
  if (question.type === 'multipleChoice') {
    return (question as any).answers[userAnswer] || 'No answer'
  } else if (question.type === 'trueOrFalse') {
    return userAnswer ? 'True' : 'False'
  } else if (question.type === 'shortText') {
    return userAnswer || 'No answer'
  } else if (question.type === 'matching') {
    const pairs = (question as any).pairs || []
    return userAnswer
      ?.map((id: string, index: number) => {
        const pair = pairs[index]
        const matched = pairs.find((p: any) => p.id === id)
        return pair ? `${pair.left} → ${matched?.right || 'No match'}` : null
      })
      .filter(Boolean)
      .join('; ') || 'No answer'
  }

  return 'Invalid answer'
}
