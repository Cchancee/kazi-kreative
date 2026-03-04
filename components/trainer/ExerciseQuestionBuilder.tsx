'use client'

import React, { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { PlusCircle, X, ChevronDown, ChevronUp } from 'lucide-react'
import type { Question } from '@/types'

interface ExerciseQuestionBuilderProps {
  questions: Question[]
  onChange: (questions: Question[]) => void
}

export function ExerciseQuestionBuilder({ questions, onChange }: ExerciseQuestionBuilderProps) {
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(
    questions.length > 0 ? questions[0].id : null
  )

  const generateId = () => `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  const addQuestion = useCallback((type: 'multipleChoice' | 'trueOrFalse'  | 'matching' = 'multipleChoice') => {
    const id = generateId()
    let newQuestion: Question
    
    switch (type) {
      case 'trueOrFalse':
        newQuestion = {
          id,
          type: 'trueOrFalse',
          text: '',
          correctAnswer: true
        }
        break
      case 'matching':
        newQuestion = {
          id,
          type: 'matching',
          text: '',
          pairs: [{ id: generateId(), left: '', right: '' }]
        }
        break
      default:
        newQuestion = {
          id,
          type: 'multipleChoice',
          text: '',
          answers: ['', ''],
          correctAnswerIndex: 0
        }
    }
    
    const updated = [...questions, newQuestion]
    onChange(updated)
    setExpandedQuestion(id)
  }, [questions, onChange])

  const removeQuestion = useCallback((questionId: string) => {
    const updated = questions.filter(q => q.id !== questionId)
    onChange(updated)
    if (expandedQuestion === questionId) {
      setExpandedQuestion(updated.length > 0 ? updated[0].id : null)
    }
  }, [questions, onChange, expandedQuestion])

  const updateQuestion = useCallback((questionId: string, updates: Partial<Question>) => {
    const updated = questions.map(q => 
      q.id === questionId ? { ...q, ...updates } : q
    )
    onChange(updated)
  }, [questions, onChange])

  const updateAnswer = useCallback((questionId: string, answerIndex: number, text: string) => {
    const updated = questions.map(q => {
      if (q.id === questionId && q.type === 'multipleChoice') {
        const newAnswers = [...q.answers]
        newAnswers[answerIndex] = text
        return { ...q, answers: newAnswers }
      }
      return q
    })
    onChange(updated)
  }, [questions, onChange])

  const updateMatchingPair = useCallback((questionId: string, pairId: string, side: 'left' | 'right', text: string) => {
    const updated = questions.map(q => {
      if (q.id === questionId && q.type === 'matching') {
        return {
          ...q,
          pairs: q.pairs.map(p => 
            p.id === pairId ? { ...p, [side]: text } : p
          )
        }
      }
      return q
    })
    onChange(updated)
  }, [questions, onChange])

  const addAnswer = useCallback((questionId: string) => {
    const updated = questions.map(q => {
      if (q.id === questionId && q.type === 'multipleChoice') {
        return { ...q, answers: [...q.answers, ''] }
      }
      return q
    })
    onChange(updated)
  }, [questions, onChange])


  const addMatchingPair = useCallback((questionId: string) => {
    const updated = questions.map(q => {
      if (q.id === questionId && q.type === 'matching') {
        return { ...q, pairs: [...q.pairs, { id: generateId(), left: '', right: '' }] }
      }
      return q
    })
    onChange(updated)
  }, [questions, onChange])

  const removeAnswer = useCallback((questionId: string, answerIndex: number) => {
    const updated = questions.map(q => {
      if (q.id === questionId && q.type === 'multipleChoice') {
        const newAnswers = q.answers.filter((_, i) => i !== answerIndex)
        let correctIndex = q.correctAnswerIndex
        
        if (correctIndex >= newAnswers.length) {
          correctIndex = newAnswers.length - 1
        }
        
        return { 
          ...q, 
          answers: newAnswers,
          correctAnswerIndex: correctIndex
        }
      }
      return q
    })
    onChange(updated)
  }, [questions, onChange])

  const removeMatchingPair = useCallback((questionId: string, pairId: string) => {
    const updated = questions.map(q => {
      if (q.id === questionId && q.type === 'matching') {
        return { ...q, pairs: q.pairs.filter(p => p.id !== pairId) }
      }
      return q
    })
    onChange(updated)
  }, [questions, onChange])

  const moveQuestion = useCallback((questionId: string, direction: 'up' | 'down') => {
    const questionIndex = questions.findIndex(q => q.id === questionId)
    if ((direction === 'up' && questionIndex === 0) || (direction === 'down' && questionIndex === questions.length - 1)) {
      return
    }

    const updatedQuestions = [...questions]
    const swapIndex = direction === 'up' ? questionIndex - 1 : questionIndex + 1;
    [updatedQuestions[questionIndex], updatedQuestions[swapIndex]] = [updatedQuestions[swapIndex], updatedQuestions[questionIndex]]
    onChange(updatedQuestions)
  }, [questions, onChange])

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Label className="text-base font-semibold">Exercise Questions</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addQuestion}
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Question
        </Button>
      </div>

      {questions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <p className="text-sm text-muted-foreground">No questions added yet</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addQuestion}
              className="mt-4"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Add First Question
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {questions.map((question, questionIndex) => (
            <Card key={question.id} className="overflow-hidden">
              <div
                className="flex items-center justify-between p-4 bg-muted/50 cursor-pointer hover:bg-muted/70"
                onClick={() => setExpandedQuestion(
                  expandedQuestion === question.id ? null : question.id
                )}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div>
                    {expandedQuestion === question.id ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">
                      Question {questionIndex + 1}
                    </p>
                    {question.text && (
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {question.text}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  {questionIndex > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => moveQuestion(question.id, 'up')}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                  )}
                  {questionIndex < questions.length - 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => moveQuestion(question.id, 'down')}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeQuestion(question.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {expandedQuestion === question.id && (
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <Label className="text-sm mb-2 block">Question Type *</Label>
                    <Select 
                      value={question.type}
                      onValueChange={(value: any) => {
                        // Convert question to new type
                        const id = question.id
                        let newQuestion: Question
                        switch (value) {
                          case 'trueOrFalse':
                            newQuestion = {
                              id,
                              type: 'trueOrFalse',
                              text: question.text,
                              correctAnswer: true
                            }
                            break
                          case 'matching':
                            newQuestion = {
                              id,
                              type: 'matching',
                              text: question.text,
                              pairs: [{ id: generateId(), left: '', right: '' }]
                            }
                            break
                          default:
                            newQuestion = {
                              id,
                              type: 'multipleChoice',
                              text: question.text,
                              answers: ['', ''],
                              correctAnswerIndex: 0
                            }
                        }
                        updateQuestion(id, newQuestion)
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="multipleChoice">Multiple Choice</SelectItem>
                        <SelectItem value="trueOrFalse">True/False</SelectItem>
                        <SelectItem value="matching">Matching</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor={`q-text-${question.id}`} className="text-sm">
                      Question Text *
                    </Label>
                    <Textarea
                      id={`q-text-${question.id}`}
                      value={question.text}
                      onChange={(e) => updateQuestion(question.id, { text: e.target.value })}
                      placeholder="Enter the question text"
                      rows={2}
                      className="mt-1"
                    />
                  </div>

                  {/* Multiple Choice */}
                  {question.type === 'multipleChoice' && (
                    <div>
                      <Label className="text-sm mb-3 block">
                        Answer Options *
                      </Label>
                      <div className="space-y-3">
                        {question.answers.map((answer, answerIndex) => (
                          <div key={answerIndex} className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <RadioGroup
                                value={question.correctAnswerIndex.toString()}
                                onValueChange={(value) => 
                                  updateQuestion(question.id, { correctAnswerIndex: parseInt(value) })
                                }
                              >
                                <RadioGroupItem 
                                  value={answerIndex.toString()} 
                                  id={`answer-${question.id}-${answerIndex}`}
                                />
                              </RadioGroup>
                              <label 
                                htmlFor={`answer-${question.id}-${answerIndex}`}
                                className="text-xs text-muted-foreground cursor-pointer"
                              >
                                Correct
                              </label>
                            </div>
                            <Input
                              value={answer}
                              onChange={(e) => updateAnswer(question.id, answerIndex, e.target.value)}
                              placeholder={`Answer option ${answerIndex + 1}`}
                              className="flex-1"
                            />
                            {question.answers.length > 2 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeAnswer(question.id, answerIndex)}
                                className="text-destructive hover:text-destructive h-9 w-9 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addAnswer(question.id)}
                        className="mt-3"
                      >
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Add Answer Option
                      </Button>
                    </div>
                  )}

                  {/* True/False */}
                  {question.type === 'trueOrFalse' && (
                    <div>
                      <Label className="text-sm mb-3 block">Correct Answer *</Label>
                      <RadioGroup 
                        value={question.correctAnswer ? 'true' : 'false'}
                        onValueChange={(value) => 
                          updateQuestion(question.id, { correctAnswer: value === 'true' })
                        }
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id={`tf-true-${question.id}`} />
                          <label htmlFor={`tf-true-${question.id}`} className="cursor-pointer">
                            True
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id={`tf-false-${question.id}`} />
                          <label htmlFor={`tf-false-${question.id}`} className="cursor-pointer">
                            False
                          </label>
                        </div>
                      </RadioGroup>
                    </div>
                  )}

                  {/* Matching */}
                  {question.type === 'matching' && (
                    <div>
                      <Label className="text-sm mb-3 block">
                        Matching Pairs *
                      </Label>
                      <div className="space-y-3">
                        {question.pairs.map((pair, pairIndex) => (
                          <div key={pair.id} className="flex items-center gap-3">
                            <div className="flex-1">
                              <Input
                                value={pair.left}
                                onChange={(e) => updateMatchingPair(question.id, pair.id, 'left', e.target.value)}
                                placeholder={`Option ${pairIndex + 1}`}
                              />
                            </div>
                            <div className="text-muted-foreground">→</div>
                            <div className="flex-1">
                              <Input
                                value={pair.right}
                                onChange={(e) => updateMatchingPair(question.id, pair.id, 'right', e.target.value)}
                                placeholder={`Match for option ${pairIndex + 1}`}
                              />
                            </div>
                            {question.pairs.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeMatchingPair(question.id, pair.id)}
                                className="text-destructive hover:text-destructive h-9 w-9 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addMatchingPair(question.id)}
                        className="mt-3"
                      >
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Add Pair
                      </Button>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
