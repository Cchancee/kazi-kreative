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
  ensureCourseChatThread,
  getCourseChatId,
  markChatMessagesAsRead,
  sendCourseChatMessage,
  subscribeToChatMessages,
  subscribeToLearnerCourseChat,
} from '@/lib/chatService'

interface CourseChatPanelProps {
  courseId: string
  courseTitle: string
  learnerId: string
  learnerName: string
  trainerId: string
  trainerName: string
}

function formatMessageTime(date: Date | null): string {
  if (!date) return 'now'
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function CourseChatPanel({
  courseId,
  courseTitle,
  learnerId,
  learnerName,
  trainerId,
  trainerName,
}: CourseChatPanelProps) {
  const [thread, setThread] = useState<CourseChatThread | null>(null)
  const [messages, setMessages] = useState<CourseChatMessage[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [sending, setSending] = useState(false)
  const [bootstrapping, setBootstrapping] = useState(true)
  const initializedMessagesRef = useRef(false)
  const lastNotifiedMessageIdRef = useRef<string | null>(null)
  const messageListRef = useRef<HTMLDivElement | null>(null)

  const chatId = useMemo(() => getCourseChatId(courseId, learnerId), [courseId, learnerId])
  const unreadForLearner = thread?.unreadCountByUser?.[learnerId] || 0

  useEffect(() => {
    let isMounted = true

    const init = async () => {
      try {
        await ensureCourseChatThread({
          courseId,
          courseTitle,
          learnerId,
          learnerName,
          trainerId,
          trainerName,
        })
      } catch (error) {
        console.error('Error initializing learner chat thread:', error)
      } finally {
        if (isMounted) setBootstrapping(false)
      }
    }

    init()

    return () => {
      isMounted = false
    }
  }, [courseId, courseTitle, learnerId, learnerName, trainerId, trainerName])

  useEffect(() => {
    const unsubscribe = subscribeToLearnerCourseChat(courseId, learnerId, setThread)
    return () => unsubscribe()
  }, [courseId, learnerId])

  useEffect(() => {
    const unsubscribe = subscribeToChatMessages(chatId, setMessages)
    return () => unsubscribe()
  }, [chatId])

  useEffect(() => {
    if (unreadForLearner > 0) {
      void markChatMessagesAsRead(chatId, learnerId)
    }
  }, [chatId, learnerId, unreadForLearner])

  useEffect(() => {
    if (messages.length === 0) return

    const latest = messages[messages.length - 1]
    if (!initializedMessagesRef.current) {
      initializedMessagesRef.current = true
      lastNotifiedMessageIdRef.current = latest.id
      return
    }

    if (latest.id === lastNotifiedMessageIdRef.current) return
    lastNotifiedMessageIdRef.current = latest.id

    if (latest.senderId !== learnerId) {
      toast('New message from trainer', {
        description: latest.content,
      })
    }
  }, [learnerId, messages])

  useEffect(() => {
    if (!messageListRef.current) return
    messageListRef.current.scrollTop = messageListRef.current.scrollHeight
  }, [messages])

  const handleSendMessage = async () => {
    const content = messageInput.trim()
    if (!content || sending) return

    try {
      setSending(true)
      await sendCourseChatMessage({
        courseId,
        courseTitle,
        learnerId,
        learnerName,
        trainerId,
        trainerName,
        senderId: learnerId,
        senderName: learnerName,
        recipientId: trainerId,
        content,
      })
      setMessageInput('')
    } catch (error) {
      console.error('Error sending learner message:', error)
      toast.error('Could not send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Card className="w-full shadow-lg border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            Chat with {trainerName}
          </CardTitle>
          {unreadForLearner > 0 && <Badge variant="secondary">{unreadForLearner} new</Badge>}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div ref={messageListRef} className="h-64 overflow-y-auto rounded-md border bg-muted/30 p-3 space-y-2">
          {bootstrapping ? (
            <p className="text-sm text-muted-foreground">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Start the conversation with your trainer for this course.
            </p>
          ) : (
            messages.map((message) => {
              const fromLearner = message.senderId === learnerId
              return (
                <div key={message.id} className={`flex ${fromLearner ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                      fromLearner ? 'bg-primary text-primary-foreground' : 'bg-card border'
                    }`}
                  >
                    <p className="break-words">{message.content}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        fromLearner ? 'text-primary-foreground/80' : 'text-muted-foreground'
                      }`}
                    >
                      {message.senderName} · {formatMessageTime(message.createdAt)}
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
            placeholder="Write a message to your trainer..."
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                void handleSendMessage()
              }
            }}
          />
          <Button type="button" size="icon" onClick={() => void handleSendMessage()} disabled={sending}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
