  'use client'

  import React, { useState, useEffect } from 'react'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
  import { ArrowRight, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'
  import { useLearning } from '@/context/LearningContext'
  import { checkAnswer, isAnswerComplete } from '@/lib/questionValidator'
  import type { Question } from '@/types'
  import { useAuth } from '@/context/AuthContext'
  import { logLearningEvent } from '@/lib/learningLogService'

  interface ExerciseScreenProps {
    screenId: string
    title: string
    question: Question
    onNext?: () => void
    onPrevious?: () => void
    xpReward?: number
    canGoNext: boolean
    canGoPrevious?: boolean
    isReview?: boolean
    savedAnswer?: any
  }

  export const ExerciseScreen: React.FC<ExerciseScreenProps> = ({
    screenId,
    title,
    question,
    onNext,
    onPrevious,
    xpReward = 20,
    canGoNext,
    canGoPrevious = false,
    isReview = false,
    savedAnswer,
  }) => {
    const { recordAnswer, session } = useLearning()
    const { user } = useAuth()
    const [answer, setAnswer] = useState<any>(null)
    const [isAnswered, setIsAnswered] = useState(false)
    const [isCorrect, setIsCorrect] = useState(false)

    // Load answer from session context for this specific screen
    React.useEffect(() => {
      if (session?.answers[screenId]) {
        const savedData = session.answers[screenId]
        setAnswer(savedData.answer)
        setIsCorrect(savedData.isCorrect)
        setIsAnswered(true)
      } else if (isReview && savedAnswer) {
        setAnswer(savedAnswer.answer)
        setIsCorrect(savedAnswer.isCorrect)
        setIsAnswered(true)
      } else {
        // Reset state when screen changes
        setAnswer(null)
        setIsAnswered(false)
        setIsCorrect(false)
      }
    }, [screenId, session?.answers, isReview, savedAnswer])


    const handleSubmit = () => {
      if (!isAnswerComplete(question, answer)) return

      const correct = checkAnswer(question, answer)
      setIsCorrect(correct)
      setIsAnswered(true)

      // Record the answer with the correct field name for Firebase
      recordAnswer(screenId, {
        questionId: question.id,
        answer: answer,
        isCorrect: correct,
        selectedIndex: typeof answer === 'number' ? answer : undefined,
        selectedValue: typeof answer !== 'number' ? answer : undefined,
        answeredAt: new Date(),
      })

      // Log exercise submission for ML model
      if (user && session) {
        void logLearningEvent({
          userId: user.id,
          courseId: session.courseId,
          chapterId: session.chapterId,
          exerciseId: question.id,
          event: 'exercise_submitted',
          correct,
          score: correct ? 100 : 0,
          maxScore: 100,
          screenIndex: session.currentScreenIndex,
          totalScreens: session.totalScreens,
        })
      }
    }

    return (
      <div className="flex justify-center min-h-screen p-4 md:p-8">
        <div className="w-full max-w-2xl space-y-8 animate-in fade-in duration-500">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground text-pretty">
              {title}
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary">
                <span>+{xpReward} XP</span>
              </span>
            </div>
          </div>

          {/* Question */}
          <div className="space-y-6">
            <div className="bg-card rounded-lg p-6 border border-border">
              <p className="text-xl font-medium text-foreground text-pretty">
                {question.text}
              </p>
            </div>

            {/* Answer Options - Multiple Choice */}
            {question.type === 'multipleChoice' && (
              <div className="space-y-3">
                {(question as any).answers.map((option: string, index: number) => {
                  const isSelected = answer === index
                  const isCorrectAnswer = index === (question as any).correctAnswerIndex
                  let buttonStyle = 'bg-card border border-border hover:border-primary'

                  if (isAnswered) {
                    if (isCorrectAnswer) {
                      buttonStyle = 'bg-green-50 border border-green-300 dark:bg-green-950'
                    } else if (isSelected && !isCorrect) {
                      buttonStyle = 'bg-red-50 border border-red-300 dark:bg-red-950'
                    } else if (isSelected) {
                      buttonStyle = 'bg-green-50 border border-green-300 dark:bg-green-950'
                    }
                  } else if (isSelected) {
                    buttonStyle = 'bg-primary/10 border border-primary'
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => !isAnswered && !isReview && setAnswer(index)}
                      disabled={isAnswered && !isReview}
                      className={`w-full p-4 rounded-lg text-left transition-all ${buttonStyle} ${
                        isAnswered && !isReview ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                            isSelected
                              ? 'border-primary bg-primary'
                              : 'border-muted-foreground'
                          }`}
                        >
                          {isAnswered && isCorrectAnswer && (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                        <span className="text-foreground font-medium">{option}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {/* True/False */}
            {question.type === 'trueOrFalse' && (
              <div className="space-y-3">
                {['True', 'False'].map((option, index) => {
                  const value = option === 'True'
                  const isSelected = answer === value
                  const isCorrectAnswer = value === (question as any).correctAnswer
                  let buttonStyle = 'bg-card border border-border hover:border-primary'

                  if (isAnswered) {
                    if (isCorrectAnswer) {
                      buttonStyle = 'bg-green-50 border border-green-300 dark:bg-green-950'
                    } else if (isSelected && !isCorrect) {
                      buttonStyle = 'bg-red-50 border border-red-300 dark:bg-red-950'
                    } else if (isSelected) {
                      buttonStyle = 'bg-green-50 border border-green-300 dark:bg-green-950'
                    }
                  } else if (isSelected) {
                    buttonStyle = 'bg-primary/10 border border-primary'
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => !isAnswered && !isReview && setAnswer(value)}
                      disabled={isAnswered && !isReview}
                      className={`w-full p-4 rounded-lg text-left transition-all ${buttonStyle} ${
                        isAnswered && !isReview ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                            isSelected
                              ? 'border-primary bg-primary'
                              : 'border-muted-foreground'
                          }`}
                        >
                          {isAnswered && isCorrectAnswer && (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                        <span className="text-foreground font-medium">{option}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {/* Short Text */}
            {question.type === 'shortText' && (
              <div className="space-y-3">
                <Input
                  type="text"
                  value={answer || ''}
                  onChange={(e) => !isAnswered && !isReview && setAnswer(e.target.value)}
                  disabled={isAnswered && !isReview}
                  placeholder="Type your answer here..."
                  className="p-4 text-lg"
                />
                {isAnswered && (
                  <div className="p-3 rounded-lg bg-muted text-sm">
                    <p className="font-medium text-foreground">Your answer: {answer}</p>
                  </div>
                )}
              </div>
            )}

            {/* Matching */}
            {question.type === 'matching' && (
              <div className="space-y-4">
                {(question as any).pairs.map((pair: any, index: number) => (
                  <div key={pair.id} className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Option {index + 1}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-card border border-border rounded-lg p-3">
                        <p className="text-foreground font-medium">{pair.left}</p>
                      </div>
                      <span className="text-muted-foreground">→</span>
                      <select
                        value={answer?.[index] || ''}
                        onChange={(e) => {
                          if (!isAnswered && !isReview) {
                            const newAnswer = answer ? [...answer] : (question as any).pairs.map((p: any) => '')
                            newAnswer[index] = e.target.value
                            setAnswer(newAnswer)
                          }
                        }}
                        disabled={isAnswered && !isReview}
                        className="flex-1 bg-card border border-border rounded-lg p-3 text-foreground"
                      >
                        <option value="">Select match...</option>
                        {(question as any).pairs.map((p: any) => (
                          <option key={p.id} value={p.id}>
                            {p.right}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Result Feedback */}
            {isAnswered && (
              <div
                className={`rounded-lg p-4 text-center ${
                  isCorrect
                    ? 'bg-green-50 border border-green-200 dark:bg-green-950'
                    : 'bg-orange-50 border border-orange-200 dark:bg-orange-950'
                }`}
              >
                <p className="text-lg font-bold text-foreground">
                  {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            {canGoPrevious && !isAnswered && !isReview && (
              <Button
                onClick={onPrevious}
                variant="outline"
                size="lg"
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>
            )}
            {!isAnswered && !isReview ? (
              <Button
                onClick={handleSubmit}
                disabled={!isAnswerComplete(question, answer)}
                size="lg"
                className="ml-auto"
              >
                Submit Answer
              </Button>
            ) : (
              <>
                {canGoPrevious && (
                  <Button
                    onClick={onPrevious}
                    variant="outline"
                    size="lg"
                    className="gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </Button>
                )}
                {canGoNext && (
                  <Button
                    onClick={onNext}
                    size="lg"
                    className="ml-auto gap-2"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
                {!canGoNext && (
                  <div className="ml-auto text-sm text-muted-foreground italic">
                    {isReview ? 'Review complete' : 'Ready to finish?'}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    )
  }
