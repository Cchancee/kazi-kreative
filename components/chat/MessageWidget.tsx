'use client'

import { useEffect, useRef, useState } from 'react'
import {
  MessageCircle,
  Send,
  X,
  Maximize2,
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  Paperclip,
  Monitor,
  FileText,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  ChatAttachment,
  CourseChatMessage,
  CourseChatThread,
  ensureCourseChatThread,
  getCourseChatId,
  markChatMessagesAsRead,
  sendCourseChatMessage,
  subscribeToChatMessages,
  subscribeToAllUserCourseChats,
  subscribeToUnreadMessageCount,
  subscribeToLearnerCourseChat,
} from '@/lib/chatService'
import { uploadToCloudinary } from '@/lib/uploadService'
import { usePathname, useRouter } from 'next/navigation'


// ─── Types ────────────────────────────────────────────────────────────────────

export interface SingleThread {
  courseId: string
  courseTitle: string
  learnerId: string
  learnerName: string
  trainerId: string
  trainerName: string
}

interface MessageWidgetProps {
  userId: string
  userName: string
  userRole: 'learner' | 'trainer'
  inboxPath: string
  /** When provided, widget operates in single-conversation mode (course page) */
  singleThread?: SingleThread
}

type WidgetView = 'list' | 'chat'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(date: Date | null): string {
  if (!date) return ''
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  if (diff < 86_400_000) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// ─── Message status indicator ─────────────────────────────────────────────────

function MessageStatus({ message, userId }: { message: CourseChatMessage; userId: string }) {
  if (message.senderId !== userId) return null
  if (message.createdAt === null)
    return <Clock size={10} className="inline ml-1 opacity-50" />
  if (message.isRead)
    return <CheckCheck size={10} className="inline ml-1 text-primary-foreground/70" />
  return <Check size={10} className="inline ml-1 opacity-60" />
}

// ─── Widget ───────────────────────────────────────────────────────────────────

export function MessageWidget({
  userId,
  userName,
  userRole,
  inboxPath,
  singleThread,
}: MessageWidgetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [view, setView] = useState<WidgetView>(singleThread ? 'chat' : 'list')
  const [threads, setThreads] = useState<CourseChatThread[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [messages, setMessages] = useState<CourseChatMessage[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [sending, setSending] = useState(false)
  const [totalUnread, setTotalUnread] = useState(0)
  const [singleUnread, setSingleUnread] = useState(0)
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([])
  const [uploading, setUploading] = useState(false)

  const messageListRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const pathname = usePathname()

  const singleChatId = singleThread
    ? getCourseChatId(singleThread.courseId, singleThread.learnerId)
    : null

  // ── Total unread count for the button badge ──────────────────────────────
  useEffect(() => {
    const unsub = subscribeToUnreadMessageCount(userId, setTotalUnread)
    return () => unsub()
  }, [userId])

  // ── Single-thread unread (course page mode) ──────────────────────────────
  useEffect(() => {
    if (!singleThread) return
    const unsub = subscribeToLearnerCourseChat(
      singleThread.courseId,
      singleThread.learnerId,
      (thread) => setSingleUnread(thread?.unreadCountByUser?.[userId] || 0)
    )
    return () => unsub()
  }, [singleThread, userId])

  // ── All threads (dashboard mode) ─────────────────────────────────────────
  useEffect(() => {
    if (singleThread) return
    const unsub = subscribeToAllUserCourseChats(userId, setThreads)
    return () => unsub()
  }, [userId, singleThread])

  // ── Ensure the chat thread doc exists in single mode ─────────────────────
  useEffect(() => {
    if (!singleThread) return
    ensureCourseChatThread(singleThread).catch(console.error)
  }, [singleThread])

  // ── Set active chat in single mode ───────────────────────────────────────
  useEffect(() => {
    if (singleChatId && !activeChatId) setActiveChatId(singleChatId)
  }, [singleChatId, activeChatId])

  // ── Subscribe to messages for active chat ────────────────────────────────
  useEffect(() => {
    if (!activeChatId) { setMessages([]); return }
    const unsub = subscribeToChatMessages(activeChatId, setMessages)
    return () => unsub()
  }, [activeChatId])

  // ── Mark as read when chat is open ───────────────────────────────────────
  useEffect(() => {
    if (!activeChatId || !isOpen) return
    const thread = threads.find((t) => t.id === activeChatId)
    const unread =
      thread?.unreadCountByUser?.[userId] ??
      (singleChatId === activeChatId ? singleUnread : 0)
    if (unread > 0) void markChatMessagesAsRead(activeChatId, userId)
  }, [activeChatId, isOpen, threads, userId, singleChatId, singleUnread])

  // ── Auto-scroll to latest message ────────────────────────────────────────
  useEffect(() => {
    if (!messageListRef.current) return
    messageListRef.current.scrollTop = messageListRef.current.scrollHeight
  }, [messages])

  // ── Focus input when entering chat view ──────────────────────────────────
  useEffect(() => {
    if (view === 'chat' && isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [view, isOpen])

  // ── Active thread data ────────────────────────────────────────────────────
  const activeThread: CourseChatThread | null = singleThread
    ? threads.find((t) => t.id === singleChatId) ?? {
        id: singleChatId!,
        courseId: singleThread.courseId,
        courseTitle: singleThread.courseTitle,
        learnerId: singleThread.learnerId,
        learnerName: singleThread.learnerName,
        trainerId: singleThread.trainerId,
        trainerName: singleThread.trainerName,
        participantIds: [singleThread.learnerId, singleThread.trainerId],
        lastMessage: '',
        lastMessageAt: null,
        unreadCountByUser: {},
        createdAt: null,
        updatedAt: null,
      }
    : threads.find((t) => t.id === activeChatId) ?? null

  const threadDisplayName = activeThread
    ? userRole === 'learner'
      ? activeThread.trainerName
      : activeThread.learnerName
    : ''

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSendMessage = async () => {
    const content = messageInput.trim()
    if (!content && pendingAttachments.length === 0) return
    if (sending || !activeThread) return

    setSending(true)
    setMessageInput('')
    const attachmentsToSend = [...pendingAttachments]
    setPendingAttachments([])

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
        attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
      })
    } catch {
      toast.error('Could not send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  // ── Attach current screen ─────────────────────────────────────────────────
  const handleAttachScreen = () => {
    // Include query params so screen links deep-link to the exact lesson screen
    const fullPath = pathname + window.location.search
    const screenAttachment: ChatAttachment = {
      type: 'screen',
      path: fullPath,
      name: document.title || fullPath,
    }
    setPendingAttachments((prev) => [...prev, screenAttachment])
    toast.success('Current screen attached')
  }

  // ── Attach file ──────────────────────────────────────────────────────────
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File must be under 10 MB')
      return
    }

    setUploading(true)
    try {
      const isImage = file.type.startsWith('image/')
      const resourceType = isImage ? 'image' : 'raw'
      const url = await uploadToCloudinary(file, resourceType)
      const attachment: ChatAttachment = {
        type: isImage ? 'image' : 'document',
        url,
        name: file.name,
        mimeType: file.type,
      }
      setPendingAttachments((prev) => [...prev, attachment])
    } catch {
      toast.error('Upload failed. Try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleSelectThread = (chatId: string) => {
    setActiveChatId(chatId)
    setView('chat')
  }

  const handleBackToList = () => {
    if (singleThread) { setIsOpen(false); return }
    setView('list')
    setActiveChatId(null)
    setMessages([])
  }

  const handleExpand = () => {
    const qs = activeChatId ? `?chatId=${activeChatId}` : ''
    router.push(`${inboxPath}${qs}`)
    setIsOpen(false)
  }

  const unreadForButton = singleThread ? singleUnread : totalUnread

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 font-['Nunito',sans-serif]">
      {/* ── Panel ─────────────────────────────────────────────────────────── */}
      <div
        className={`w-[360px] max-w-[calc(100vw-3rem)] bg-card border-2 border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-200 ${
          isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
        style={{ maxHeight: '500px' }}
      >
        {/* Header */}
        <div className="bg-primary text-white flex items-center gap-2.5 px-4 py-3 shrink-0">
          {view === 'chat' && !singleThread && (
            <button
              onClick={handleBackToList}
              className="hover:opacity-70 transition-opacity p-0.5"
              aria-label="Back to conversations"
            >
              <ArrowLeft size={16} strokeWidth={2.5} />
            </button>
          )}

          <div className="flex-1 min-w-0">
            {view === 'chat' && activeThread ? (
              <div>
                <div className="text-[13px] font-black truncate leading-tight">
                  {threadDisplayName}
                </div>
                <div className="text-[10px] opacity-70 truncate leading-tight mt-0.5">
                  {activeThread.courseTitle}
                </div>
              </div>
            ) : (
              <div className="text-[13px] font-black flex items-center gap-2">
                <MessageCircle size={15} strokeWidth={2.5} />
                Messages
              </div>
            )}
          </div>

          <button
            onClick={handleExpand}
            className="hover:opacity-70 transition-opacity p-0.5"
            title="Open full inbox"
            aria-label="Expand to full inbox"
          >
            <Maximize2 size={15} strokeWidth={2.5} />
          </button>

          <button
            onClick={() => setIsOpen(false)}
            className="hover:opacity-70 transition-opacity p-0.5"
            aria-label="Close"
          >
            <X size={15} strokeWidth={2.5} />
          </button>
        </div>

        {/* ── Thread list view ───────────────────────────────────────────── */}
        {view === 'list' && (
          <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
            {threads.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <MessageCircle size={26} className="text-primary" strokeWidth={1.8} />
                </div>
                <p className="text-[13px] font-black text-foreground">No conversations yet</p>
                {userRole === 'learner' && (
                  <p className="text-xs text-muted-foreground mt-1 font-semibold">
                    Visit a course to start chatting with your trainer
                  </p>
                )}
              </div>
            ) : (
              <div>
                {threads.map((thread) => {
                  const unread = thread.unreadCountByUser?.[userId] || 0
                  const name =
                    userRole === 'learner' ? thread.trainerName : thread.learnerName
                  return (
                    <button
                      key={thread.id}
                      onClick={() => handleSelectThread(thread.id)}
                      className="w-full text-left px-4 py-3 border-b border-border/40 hover:bg-muted/50 transition-colors flex items-start gap-3"
                    >
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-[11px] font-black text-primary">
                        {getInitials(name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-extrabold text-foreground truncate">
                            {name}
                          </span>
                          <span className="text-[10px] text-muted-foreground shrink-0 font-semibold">
                            {formatTime(thread.lastMessageAt)}
                          </span>
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate font-semibold mt-0.5">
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
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Chat view ──────────────────────────────────────────────────── */}
        {view === 'chat' && (
          <>
            {/* Messages */}
            <div
              ref={messageListRef}
              className="flex-1 overflow-y-auto p-4 space-y-2"
              style={{ minHeight: 0 }}
            >
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <MessageCircle size={22} className="text-primary" strokeWidth={1.8} />
                    </div>
                    <p className="text-[13px] font-black text-foreground">
                      {singleThread
                        ? `Chat with ${singleThread.trainerName}`
                        : 'No messages yet'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 font-semibold">
                      Say hello to start the conversation
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = msg.senderId === userId
                  const nextMsg = messages[i + 1]
                  const isLastFromMe =
                    isMe && (!nextMsg || nextMsg.senderId !== userId)

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className="max-w-[80%]">
                        <div
                          className={`px-3.5 py-2.5 text-[13px] font-semibold break-words leading-relaxed space-y-2 ${
                            isMe
                              ? 'bg-primary text-primary-foreground rounded-[18px_18px_4px_18px]'
                              : 'bg-muted border border-border rounded-[18px_18px_18px_4px] text-foreground'
                          }`}
                        >
                          {msg.content && <p>{msg.content}</p>}

                          {/* Attachments */}
                          {msg.attachments?.map((att, ai) => (
                            <div key={ai}>
                              {att.type === 'image' && att.url && (
                                <a href={att.url} target="_blank" rel="noopener noreferrer">
                                  <img
                                    src={att.url}
                                    alt={att.name || 'image'}
                                    className="rounded-xl max-w-[200px] mt-1 border border-border/30"
                                  />
                                </a>
                              )}
                              {att.type === 'document' && att.url && (
                                <a
                                  href={att.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`flex items-center gap-1.5 text-[12px] font-bold underline ${isMe ? 'text-primary-foreground/90' : 'text-primary'}`}
                                >
                                  <FileText size={13} />
                                  {att.name || 'Document'}
                                </a>
                              )}
                              {att.type === 'screen' && att.path && (
                                <button
                                  onClick={() => router.push(att.path!)}
                                  className={`flex items-center gap-1.5 text-[12px] font-bold underline ${isMe ? 'text-primary-foreground/90' : 'text-primary'}`}
                                >
                                  <Monitor size={13} />
                                  <span className="truncate max-w-[160px]">{att.name || att.path}</span>
                                  <ExternalLink size={11} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Timestamp + status */}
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

            {/* Input */}
            <div className="border-t-2 border-border/60 shrink-0 bg-card/50">
              {/* Pending attachment previews */}
              {pendingAttachments.length > 0 && (
                <div className="px-3 pt-2 flex flex-wrap gap-1.5">
                  {pendingAttachments.map((att, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-lg px-2 py-1 text-[11px] font-bold text-primary"
                    >
                      {att.type === 'screen' && <Monitor size={11} />}
                      {att.type === 'image' && <ImageIcon size={11} />}
                      {att.type === 'document' && <FileText size={11} />}
                      <span className="max-w-[90px] truncate">{att.name || att.type}</span>
                      <button
                        onClick={() => setPendingAttachments((prev) => prev.filter((_, j) => j !== i))}
                        className="hover:text-destructive transition-colors"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="px-3 py-2.5 flex items-center gap-1.5">
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {/* Attach file */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || sending}
                  title="Attach file or image"
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground disabled:opacity-40 shrink-0"
                >
                  {uploading
                    ? <div className="w-3.5 h-3.5 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
                    : <Paperclip size={15} />
                  }
                </button>

                {/* Attach screen */}
                <button
                  onClick={handleAttachScreen}
                  disabled={sending}
                  title="Attach current screen"
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground disabled:opacity-40 shrink-0"
                >
                  <Monitor size={15} />
                </button>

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
                  placeholder="Type a message..."
                  className="flex-1 text-[13px] font-semibold bg-muted/60 rounded-full px-4 py-2 outline-none border-2 border-transparent focus:border-primary/30 text-foreground placeholder:text-muted-foreground transition-colors"
                  disabled={sending}
                />
                <button
                  onClick={() => void handleSendMessage()}
                  disabled={(!messageInput.trim() && pendingAttachments.length === 0) || sending}
                  className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center shrink-0 disabled:opacity-40 hover:opacity-90 active:scale-95 transition-all"
                  aria-label="Send message"
                >
                  {sending ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send size={14} strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Trigger button ────────────────────────────────────────────────── */}
      <button
        onClick={() => {
          setIsOpen((prev) => !prev)
          if (singleThread && !isOpen) setView('chat')
        }}
        className="flex items-center gap-2.5 bg-primary text-white rounded-2xl px-5 py-3 text-[13px] font-extrabold shadow-[0_4px_0_hsl(var(--primary)/0.45)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
      >
        <MessageCircle size={18} strokeWidth={2.5} />
        Messages
        {unreadForButton > 0 && (
          <span className="bg-secondary text-white text-[10px] font-black rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
            {unreadForButton > 99 ? '99+' : unreadForButton}
          </span>
        )}
      </button>
    </div>
  )
}
