'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  CourseChatMessage,
  CourseChatThread,
  markChatMessagesAsRead,
  sendCourseChatMessage,
  subscribeToChatMessages,
  subscribeToTrainerCourseChats,
} from '@/lib/chatService'

interface CourseTrainerInboxProps {
  courseId: string
  courseTitle: string
  trainerId: string
  trainerName: string
}

function formatTime(date: Date | null): string {
  if (!date) return 'now'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function CourseTrainerInbox({
  courseId,
  courseTitle,
  trainerId,
  trainerName,
}: CourseTrainerInboxProps) {
  const [threads, setThreads] = useState<CourseChatThread[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<CourseChatMessage[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [sending, setSending] = useState(false)
  const messageListRef = useRef<HTMLDivElement | null>(null)
  const initializedThreadsRef = useRef(false)
  const previousMessageTimeRef = useRef<Record<string, number>>({})

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeChatId) || null,
    [activeChatId, threads]
  )
  const activeUnreadCount = activeThread?.unreadCountByUser?.[trainerId] || 0
  const totalUnread = threads.reduce((total, thread) => total + (thread.unreadCountByUser?.[trainerId] || 0), 0)

  useEffect(() => {
    const unsubscribe = subscribeToTrainerCourseChats(courseId, trainerId, (nextThreads) => {
      if (initializedThreadsRef.current) {
        for (const thread of nextThreads) {
          const current = thread.lastMessageAt?.getTime() || 0
          const previous = previousMessageTimeRef.current[thread.id] || 0
          if (current > previous && thread.lastMessageSenderId && thread.lastMessageSenderId !== trainerId) {
            toast(`New message from ${thread.learnerName}`, {
              description: thread.lastMessage || 'Open chat to reply.',
            })
          }
        }
      } else {
        initializedThreadsRef.current = true
      }

      const nextTimes: Record<string, number> = {}
      nextThreads.forEach((thread) => {
        nextTimes[thread.id] = thread.lastMessageAt?.getTime() || 0
      })
      previousMessageTimeRef.current = nextTimes

      setThreads(nextThreads)
      setActiveChatId((current) => {
        if (current && nextThreads.some((thread) => thread.id === current)) return current
        return nextThreads[0]?.id || null
      })
    })

    return () => unsubscribe()
  }, [courseId, trainerId])

  useEffect(() => {
    if (!activeChatId) {
      setMessages([])
      return
    }
    const unsubscribe = subscribeToChatMessages(activeChatId, setMessages)
    return () => unsubscribe()
  }, [activeChatId])

  useEffect(() => {
    if (!messageListRef.current) return
    messageListRef.current.scrollTop = messageListRef.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (!activeChatId || activeUnreadCount <= 0) return
    void markChatMessagesAsRead(activeChatId, trainerId)
  }, [activeChatId, activeUnreadCount, trainerId])

  const handleSendMessage = async () => {
    if (!activeThread || sending) return
    const content = messageInput.trim()
    if (!content) return

    try {
      setSending(true)
      await sendCourseChatMessage({
        courseId,
        courseTitle,
        learnerId: activeThread.learnerId,
        learnerName: activeThread.learnerName,
        trainerId,
        trainerName,
        senderId: trainerId,
        senderName: trainerName,
        recipientId: activeThread.learnerId,
        content,
      })
      setMessageInput('')
    } catch (error) {
      console.error('Error sending trainer message:', error)
      toast.error('Could not send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Card id="messages" className="mb-8">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Learner Messages
          </CardTitle>
          {totalUnread > 0 && <Badge variant="secondary">{totalUnread} unread</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
          <div className="border rounded-md bg-muted/20 max-h-[420px] overflow-y-auto">
            {threads.length === 0 ? (
              <p className="text-sm text-muted-foreground p-4">No learner messages yet for this course.</p>
            ) : (
              threads.map((thread) => {
                const unread = thread.unreadCountByUser?.[trainerId] || 0
                const selected = thread.id === activeChatId

                return (
                  <button
                    key={thread.id}
                    className={`w-full text-left p-3 border-b hover:bg-muted/50 transition-colors ${
                      selected ? 'bg-muted' : ''
                    }`}
                    onClick={() => setActiveChatId(thread.id)}
                    type="button"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="font-semibold text-sm truncate">{thread.learnerName}</p>
                      {unread > 0 && <Badge variant="secondary">{unread}</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{thread.lastMessage || 'No messages yet'}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{formatTime(thread.lastMessageAt)}</p>
                  </button>
                )
              })
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div ref={messageListRef} className="border rounded-md bg-muted/20 p-3 h-[340px] overflow-y-auto space-y-2">
              {!activeThread ? (
                <p className="text-sm text-muted-foreground">
                  Select a learner thread to view and respond to messages.
                </p>
              ) : messages.length === 0 ? (
                <p className="text-sm text-muted-foreground">No messages yet in this thread.</p>
              ) : (
                messages.map((message) => {
                  const fromTrainer = message.senderId === trainerId
                  return (
                    <div key={message.id} className={`flex ${fromTrainer ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                          fromTrainer ? 'bg-primary text-primary-foreground' : 'bg-card border'
                        }`}
                      >
                        <p className="break-words">{message.content}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            fromTrainer ? 'text-primary-foreground/80' : 'text-muted-foreground'
                          }`}
                        >
                          {message.senderName} · {formatTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="flex items-center gap-2">
              <Input
                value={messageInput}
                onChange={(event) => setMessageInput(event.target.value)}
                placeholder={activeThread ? `Reply to ${activeThread.learnerName}...` : 'Select a chat to reply'}
                disabled={!activeThread}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void handleSendMessage()
                  }
                }}
              />
              <Button
                type="button"
                size="icon"
                onClick={() => void handleSendMessage()}
                disabled={!activeThread || sending}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
