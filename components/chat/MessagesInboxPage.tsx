'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  MessageCircle,
  Send,
  Search,
  X,
  Plus,
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  BookOpen,
  GraduationCap,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  CourseChatMessage,
  CourseChatThread,
  ensureCourseChatThread,
  getCourseChatId,
  markChatMessagesAsRead,
  sendCourseChatMessage,
  subscribeToChatMessages,
  subscribeToAllUserCourseChats,
} from '@/lib/chatService'
import { learnerService } from '@/lib/learnerService'
import { Enrollment, Course } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface MessagesInboxPageProps {
  userId: string
  userName: string
  userRole: 'learner' | 'trainer'
  /** Pre-select a specific thread on load */
  initialChatId?: string | null
}

interface EnrolledCourseItem {
  courseId: string
  courseTitle: string
  trainerId: string
  trainerName: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(date: Date | null): string {
  if (!date) return ''
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  if (diff < 86_400_000)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}

// ─── Message status ────────────────────────────────────────────────────────────

function MessageStatus({ message, userId }: { message: CourseChatMessage; userId: string }) {
  if (message.senderId !== userId) return null
  if (message.createdAt === null)
    return <Clock size={11} className="inline ml-1 opacity-50" />
  if (message.isRead)
    return <CheckCheck size={11} className="inline ml-1 text-primary" />
  return <Check size={11} className="inline ml-1 opacity-60" />
}

// ─── New Chat Modal (learner) ─────────────────────────────────────────────────

function NewChatModal({
  userId,
  userName,
  courses,
  onSelect,
  onClose,
}: {
  userId: string
  userName: string
  courses: EnrolledCourseItem[]
  onSelect: (chatId: string) => void
  onClose: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = courses.filter(
    (c) =>
      c.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.trainerName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handlePick = async (course: EnrolledCourseItem) => {
    setLoading(true)
    try {
      const chatId = await ensureCourseChatThread({
        courseId: course.courseId,
        courseTitle: course.courseTitle,
        learnerId: userId,
        learnerName: userName,
        trainerId: course.trainerId,
        trainerName: course.trainerName,
      })
      onSelect(chatId)
    } catch {
      toast.error('Failed to start conversation. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm">
      <div className="bg-card border-2 border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <MessageCircle size={16} className="text-primary" strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-black text-foreground flex-1">New Conversation</span>
          <button
            onClick={onClose}
            className="hover:opacity-60 transition-opacity"
            aria-label="Close"
          >
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pt-4 pb-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" strokeWidth={2.5} />
            <input
              type="text"
              placeholder="Search courses or trainers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-[13px] font-semibold bg-muted/60 rounded-xl border-2 border-transparent focus:border-primary/30 outline-none text-foreground placeholder:text-muted-foreground transition-colors"
            />
          </div>
        </div>

        {/* Course list */}
        <div className="overflow-y-auto px-3 pb-4" style={{ maxHeight: '300px' }}>
          {filtered.length === 0 ? (
            <div className="py-8 text-center">
              <BookOpen size={28} className="text-muted-foreground mx-auto mb-2 opacity-40" />
              <p className="text-[13px] font-bold text-muted-foreground">
                {courses.length === 0 ? 'No active enrollments found' : 'No results'}
              </p>
            </div>
          ) : (
            filtered.map((course) => (
              <button
                key={course.courseId}
                onClick={() => handlePick(course)}
                disabled={loading}
                className="w-full text-left p-3 rounded-xl hover:bg-muted/60 transition-colors flex items-center gap-3 group mb-1"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                  <BookOpen size={18} className="text-secondary" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-extrabold text-foreground truncate">
                    {course.courseTitle}
                  </div>
                  <div className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5 mt-0.5">
                    <GraduationCap size={11} strokeWidth={2.5} />
                    {course.trainerName}
                  </div>
                </div>
                <div className="text-[11px] font-extrabold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  Chat →
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main Inbox ───────────────────────────────────────────────────────────────

export function MessagesInboxPage({
  userId,
  userName,
  userRole,
  initialChatId,
}: MessagesInboxPageProps) {
  const [threads, setThreads] = useState<CourseChatThread[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId ?? null)
  const [messages, setMessages] = useState<CourseChatMessage[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [sending, setSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourseItem[]>([])
  const [loadingEnrollments, setLoadingEnrollments] = useState(false)
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list')

  const messageListRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // ── Thread subscription ───────────────────────────────────────────────────
  useEffect(() => {
    const unsub = subscribeToAllUserCourseChats(userId, (nextThreads) => {
      setThreads(nextThreads)
      // If an initialChatId was given but the thread wasn't in the first load, this picks it up
      if (initialChatId && !activeChatId) {
        setActiveChatId(initialChatId)
      }
    })
    return () => unsub()
  }, [userId])

  // ── Message subscription ──────────────────────────────────────────────────
  useEffect(() => {
    if (!activeChatId) { setMessages([]); return }
    const unsub = subscribeToChatMessages(activeChatId, setMessages)
    return () => unsub()
  }, [activeChatId])

  // ── Mark as read on open ──────────────────────────────────────────────────
  useEffect(() => {
    if (!activeChatId) return
    const thread = threads.find((t) => t.id === activeChatId)
    const unread = thread?.unreadCountByUser?.[userId] || 0
    if (unread > 0) void markChatMessagesAsRead(activeChatId, userId)
  }, [activeChatId, threads, userId])

  // ── Auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!messageListRef.current) return
    messageListRef.current.scrollTop = messageListRef.current.scrollHeight
  }, [messages])

  // ── Focus input on thread select ──────────────────────────────────────────
  useEffect(() => {
    if (activeChatId) setTimeout(() => inputRef.current?.focus(), 100)
  }, [activeChatId])

  // ── Load enrolled courses for "new chat" (learner only) ───────────────────
  useEffect(() => {
    if (userRole !== 'learner') return
    setLoadingEnrollments(true)
    learnerService
      .getLearnerEnrollments(userId)
      .then((enrollments) => {
        const items: EnrolledCourseItem[] = []
        for (const enr of enrollments) {
          if ((enr as any).status !== 'active') continue
          const course = (enr as any).course as Course | undefined
          if (!course?.trainerId) continue
          items.push({
            courseId: course.id,
            courseTitle: course.title,
            trainerId: course.trainerId,
            trainerName: course.trainerName || 'Trainer',
          })
        }
        setEnrolledCourses(items)
      })
      .catch(console.error)
      .finally(() => setLoadingEnrollments(false))
  }, [userId, userRole])

  const activeThread = threads.find((t) => t.id === activeChatId) ?? null

  const filteredThreads = threads.filter((t) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    const name = userRole === 'learner' ? t.trainerName : t.learnerName
    return (
      name.toLowerCase().includes(q) ||
      t.courseTitle.toLowerCase().includes(q) ||
      (t.lastMessage || '').toLowerCase().includes(q)
    )
  })

  const handleSelectThread = (chatId: string) => {
    setActiveChatId(chatId)
    setMobileView('chat')
  }

  const handleSendMessage = async () => {
    const content = messageInput.trim()
    if (!content || sending || !activeThread) return

    setSending(true)
    setMessageInput('')

    const recipientId =
      userRole === 'learner' ? activeThread.trainerId : activeThread.learnerId

    try {
      await sendCourseChatMessage({
        courseId: activeThread.courseId,
        courseTitle: activeThread.courseTitle,
        learnerId: activeThread.learnerId,
        learnerName: activeThread.learnerName,
        trainerId: activeThread.trainerId,
        trainerName: activeThread.trainerName,
        senderId: userId,
        senderName: userName,
        recipientId,
        content,
      })
    } catch {
      toast.error('Could not send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const totalUnread = threads.reduce(
    (sum, t) => sum + (t.unreadCountByUser?.[userId] || 0),
    0
  )

  const threadDisplayName = (thread: CourseChatThread) =>
    userRole === 'learner' ? thread.trainerName : thread.learnerName

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      className="h-[calc(100vh-7rem)] bg-card border-2 border-border rounded-2xl shadow-[0_4px_0_hsl(var(--border))] overflow-hidden flex font-['Nunito',sans-serif]"
    >
      {/* ── Sidebar: Thread list ─────────────────────────────────────────── */}
      <div
        className={`w-full md:w-[300px] md:flex flex-col border-r-2 border-border shrink-0 ${
          mobileView === 'chat' ? 'hidden' : 'flex'
        } md:flex`}
      >
        {/* Sidebar header */}
        <div className="px-4 py-4 border-b border-border/60 shrink-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <MessageCircle size={16} className="text-primary" strokeWidth={2.5} />
              </div>
              <span className="text-[15px] font-black text-foreground">Messages</span>
              {totalUnread > 0 && (
                <span className="bg-primary text-white text-[10px] font-black rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                  {totalUnread}
                </span>
              )}
            </div>

            {userRole === 'learner' && (
              <button
                onClick={() => setShowNewChat(true)}
                className="w-8 h-8 bg-primary text-white rounded-xl flex items-center justify-center shadow-[0_2px_0_hsl(var(--primary)/0.4)] hover:-translate-y-0.5 active:translate-y-0 transition-transform"
                title="New conversation"
                aria-label="Start new conversation"
              >
                <Plus size={16} strokeWidth={2.5} />
              </button>
            )}
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" strokeWidth={2.5} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-[12px] font-semibold bg-muted/50 rounded-xl border-2 border-transparent focus:border-primary/30 outline-none text-foreground placeholder:text-muted-foreground transition-colors"
            />
          </div>
        </div>

        {/* Thread list */}
        <div className="flex-1 overflow-y-auto">
          {filteredThreads.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                <MessageCircle size={26} className="text-muted-foreground" strokeWidth={1.5} />
              </div>
              <p className="text-[13px] font-black text-foreground">
                {searchQuery ? 'No results' : 'No conversations yet'}
              </p>
              {userRole === 'learner' && !searchQuery && (
                <p className="text-xs text-muted-foreground font-semibold mt-1">
                  Start a new chat with your trainer
                </p>
              )}
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const unread = thread.unreadCountByUser?.[userId] || 0
              const name = threadDisplayName(thread)
              const isActive = thread.id === activeChatId

              return (
                <button
                  key={thread.id}
                  onClick={() => handleSelectThread(thread.id)}
                  className={`w-full text-left px-4 py-3.5 border-b border-border/30 transition-colors flex items-start gap-3 ${
                    isActive
                      ? 'bg-primary/8 border-l-[3px] border-l-primary'
                      : 'hover:bg-muted/40'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-[12px] font-black ${
                      isActive ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {getInitials(name)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[13px] font-extrabold truncate ${isActive ? 'text-primary' : 'text-foreground'}`}>
                        {name}
                      </span>
                      <span className="text-[10px] text-muted-foreground shrink-0 font-semibold">
                        {formatTime(thread.lastMessageAt)}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate font-semibold mt-0.5">
                      {thread.courseTitle}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground truncate font-semibold">
                        {thread.lastMessage || 'No messages yet'}
                      </span>
                      {unread > 0 && (
                        <span className="bg-primary text-white text-[9px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shrink-0">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* ── Main: Messages area ──────────────────────────────────────────── */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          mobileView === 'list' ? 'hidden' : 'flex'
        } md:flex`}
      >
        {!activeThread ? (
          /* Empty state */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-xs px-4">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <MessageCircle size={38} className="text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="text-[17px] font-black text-foreground mb-2">
                Select a conversation
              </h3>
              <p className="text-sm text-muted-foreground font-semibold leading-relaxed">
                {userRole === 'learner'
                  ? 'Pick a conversation from the list, or start a new one with a trainer'
                  : 'Pick a conversation from the list to view and reply to messages'}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center gap-3 shrink-0 bg-card">
              {/* Mobile back */}
              <button
                className="md:hidden hover:opacity-70 transition-opacity mr-1"
                onClick={() => setMobileView('list')}
              >
                <ArrowLeft size={18} className="text-foreground" />
              </button>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-[13px] font-black text-primary">
                {getInitials(threadDisplayName(activeThread))}
              </div>

              {/* Name + course */}
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-black text-foreground truncate">
                  {threadDisplayName(activeThread)}
                </div>
                <div className="text-[11px] text-muted-foreground font-semibold truncate flex items-center gap-1.5">
                  <BookOpen size={10} strokeWidth={2.5} />
                  {activeThread.courseTitle}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={messageListRef}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-2"
              style={{ minHeight: 0 }}
            >
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center max-w-xs">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <MessageCircle size={26} className="text-primary" strokeWidth={1.8} />
                    </div>
                    <p className="text-[14px] font-black text-foreground">
                      No messages yet
                    </p>
                    <p className="text-xs text-muted-foreground font-semibold mt-1">
                      {userRole === 'learner'
                        ? `Say hello to ${activeThread.trainerName}!`
                        : `${activeThread.learnerName} hasn't messaged yet`}
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = msg.senderId === userId
                  const nextMsg = messages[i + 1]
                  const sameSenderNext = nextMsg?.senderId === msg.senderId

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${sameSenderNext ? 'mb-0.5' : 'mb-2'}`}
                    >
                      <div className="max-w-[70%]">
                        <div
                          className={`px-4 py-2.5 text-[13px] font-semibold break-words leading-relaxed ${
                            isMe
                              ? 'bg-primary text-primary-foreground rounded-[18px_18px_4px_18px]'
                              : 'bg-muted border border-border rounded-[18px_18px_18px_4px] text-foreground'
                          }`}
                        >
                          {msg.content}
                        </div>
                        <div
                          className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            {formatTime(msg.createdAt)}
                          </span>
                          {isMe && <MessageStatus message={msg} userId={userId} />}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Input area */}
            <div className="px-4 py-3 border-t-2 border-border/60 flex items-center gap-2.5 shrink-0 bg-card/50">
              <input
                ref={inputRef}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    void handleSendMessage()
                  }
                }}
                placeholder={`Message ${threadDisplayName(activeThread)}...`}
                className="flex-1 text-[13px] font-semibold bg-muted/50 rounded-xl border-2 border-border/60 focus:border-primary/40 px-4 py-2.5 outline-none text-foreground placeholder:text-muted-foreground transition-colors"
                disabled={sending}
              />
              <button
                onClick={() => void handleSendMessage()}
                disabled={!messageInput.trim() || sending}
                className="flex items-center gap-2 bg-primary text-white rounded-xl px-4 py-2.5 text-[13px] font-extrabold disabled:opacity-40 shadow-[0_3px_0_hsl(var(--primary)/0.4)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all duration-100"
                aria-label="Send"
              >
                {sending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={14} strokeWidth={2.5} />
                )}
                Send
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── New Chat Modal ───────────────────────────────────────────────── */}
      {showNewChat && (
        <NewChatModal
          userId={userId}
          userName={userName}
          courses={enrolledCourses}
          onSelect={(chatId) => {
            setActiveChatId(chatId)
            setShowNewChat(false)
            setMobileView('chat')
          }}
          onClose={() => setShowNewChat(false)}
        />
      )}
    </div>
  )
}
