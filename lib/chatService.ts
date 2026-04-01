import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  orderBy,
  writeBatch,
  increment,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

type UnreadCountByUser = Record<string, number>

export interface CourseChatThread {
  id: string
  courseId: string
  courseTitle: string
  learnerId: string
  learnerName: string
  trainerId: string
  trainerName: string
  participantIds: string[]
  lastMessage: string
  lastMessageSenderId?: string
  lastMessageAt: Date | null
  unreadCountByUser: UnreadCountByUser
  createdAt: Date | null
  updatedAt: Date | null
}

export interface ChatAttachment {
  type: 'image' | 'document' | 'screen'
  url?: string      // Cloudinary URL for image/document
  path?: string     // App route path for screen captures
  name?: string     // Original filename or screen label
  mimeType?: string
}

export interface CourseChatMessage {
  id: string
  chatId: string
  courseId: string
  senderId: string
  senderName: string
  recipientId: string
  content: string
  attachments?: ChatAttachment[]
  isRead: boolean
  readAt: Date | null
  createdAt: Date | null
  updatedAt: Date | null
}

interface EnsureCourseChatInput {
  courseId: string
  courseTitle: string
  learnerId: string
  learnerName: string
  trainerId: string
  trainerName: string
}

interface SendCourseChatMessageInput extends EnsureCourseChatInput {
  senderId: string
  senderName: string
  recipientId: string
  content: string
  attachments?: ChatAttachment[]
}

const timestampToDate = (value: unknown): Date | null => {
  if (!value || typeof value !== 'object') return null
  if ('toDate' in value && typeof value.toDate === 'function') {
    return value.toDate()
  }
  return null
}

const mapThread = (id: string, data: Record<string, unknown>): CourseChatThread => {
  return {
    id,
    courseId: String(data.courseId || ''),
    courseTitle: String(data.courseTitle || ''),
    learnerId: String(data.learnerId || ''),
    learnerName: String(data.learnerName || 'Learner'),
    trainerId: String(data.trainerId || ''),
    trainerName: String(data.trainerName || 'Trainer'),
    participantIds: Array.isArray(data.participantIds) ? data.participantIds.map((id) => String(id)) : [],
    lastMessage: String(data.lastMessage || ''),
    lastMessageSenderId: data.lastMessageSenderId ? String(data.lastMessageSenderId) : undefined,
    lastMessageAt: timestampToDate(data.lastMessageAt),
    unreadCountByUser: (data.unreadCountByUser || {}) as UnreadCountByUser,
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  }
}

const mapMessage = (id: string, data: Record<string, unknown>): CourseChatMessage => {
  return {
    id,
    chatId: String(data.chatId || ''),
    courseId: String(data.courseId || ''),
    senderId: String(data.senderId || ''),
    senderName: String(data.senderName || 'User'),
    recipientId: String(data.recipientId || ''),
    content: String(data.content || ''),
    attachments: Array.isArray(data.attachments) ? data.attachments as ChatAttachment[] : undefined,
    isRead: Boolean(data.isRead),
    readAt: timestampToDate(data.readAt),
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  }
}

const sortThreadsByLatestMessage = (threads: CourseChatThread[]) => {
  return [...threads].sort((a, b) => {
    const aTime = a.lastMessageAt?.getTime() || 0
    const bTime = b.lastMessageAt?.getTime() || 0
    return bTime - aTime
  })
}

export const getCourseChatId = (courseId: string, learnerId: string) => `${courseId}_${learnerId}`

export async function ensureCourseChatThread(input: EnsureCourseChatInput): Promise<string> {
  const chatId = getCourseChatId(input.courseId, input.learnerId)
  const chatRef = doc(db, 'courseChats', chatId)
  const existing = await getDoc(chatRef)

  if (!existing.exists()) {
    await setDoc(chatRef, {
      courseId: input.courseId,
      courseTitle: input.courseTitle,
      learnerId: input.learnerId,
      learnerName: input.learnerName,
      trainerId: input.trainerId,
      trainerName: input.trainerName,
      participantIds: [input.learnerId, input.trainerId],
      lastMessage: '',
      unreadCountByUser: {
        [input.learnerId]: 0,
        [input.trainerId]: 0,
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastMessageAt: serverTimestamp(),
    })
    return chatId
  }

  await setDoc(
    chatRef,
    {
      courseTitle: input.courseTitle,
      learnerName: input.learnerName,
      trainerName: input.trainerName,
      participantIds: [input.learnerId, input.trainerId],
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )

  return chatId
}

export async function sendCourseChatMessage(input: SendCourseChatMessageInput): Promise<string> {
  const content = input.content.trim()
  const hasAttachments = input.attachments && input.attachments.length > 0
  if (!content && !hasAttachments) return getCourseChatId(input.courseId, input.learnerId)

  const chatId = await ensureCourseChatThread(input)
  const chatRef = doc(db, 'courseChats', chatId)
  const messageRef = doc(collection(chatRef, 'messages'))
  const batch = writeBatch(db)

  const previewLabel = hasAttachments
    ? input.attachments![0].type === 'screen'
      ? '📍 Screen attached'
      : input.attachments![0].type === 'image'
      ? '🖼️ Image'
      : '📎 File'
    : content

  batch.set(messageRef, {
    chatId,
    courseId: input.courseId,
    senderId: input.senderId,
    senderName: input.senderName,
    recipientId: input.recipientId,
    content,
    ...(hasAttachments ? { attachments: input.attachments } : {}),
    isRead: false,
    readAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  batch.update(chatRef, {
    courseTitle: input.courseTitle,
    learnerName: input.learnerName,
    trainerName: input.trainerName,
    lastMessage: content || previewLabel,
    lastMessageSenderId: input.senderId,
    lastMessageAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    [`unreadCountByUser.${input.recipientId}`]: increment(1),
    [`unreadCountByUser.${input.senderId}`]: 0,
  })

  await batch.commit()
  return chatId
}

export function subscribeToLearnerCourseChat(
  courseId: string,
  learnerId: string,
  onChange: (thread: CourseChatThread | null) => void
): Unsubscribe {
  const chatRef = doc(db, 'courseChats', getCourseChatId(courseId, learnerId))
  return onSnapshot(chatRef, (snapshot) => {
    if (!snapshot.exists()) {
      onChange(null)
      return
    }
    onChange(mapThread(snapshot.id, snapshot.data() as Record<string, unknown>))
  })
}

export function subscribeToTrainerCourseChats(
  courseId: string,
  trainerId: string,
  onChange: (threads: CourseChatThread[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'courseChats'),
    where('courseId', '==', courseId),
    where('trainerId', '==', trainerId)
  )

  return onSnapshot(q, (snapshot) => {
    const threads = snapshot.docs.map((docSnap) => mapThread(docSnap.id, docSnap.data() as Record<string, unknown>))
    onChange(sortThreadsByLatestMessage(threads))
  })
}

export function subscribeToChatMessages(
  chatId: string,
  onChange: (messages: CourseChatMessage[]) => void
): Unsubscribe {
  const q = query(collection(db, 'courseChats', chatId, 'messages'), orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((docSnap) => mapMessage(docSnap.id, docSnap.data() as Record<string, unknown>))
    onChange(messages)
  })
}

export function subscribeToUnreadMessageCount(userId: string, onChange: (count: number) => void): Unsubscribe {
  const q = query(collection(db, 'courseChats'), where('participantIds', 'array-contains', userId))
  return onSnapshot(q, (snapshot) => {
    const totalUnread = snapshot.docs.reduce((total, docSnap) => {
      const data = docSnap.data() as Record<string, unknown>
      const unreadCountByUser = (data.unreadCountByUser || {}) as UnreadCountByUser
      return total + (Number(unreadCountByUser[userId]) || 0)
    }, 0)

    onChange(totalUnread)
  })
}

export function subscribeToAllUserCourseChats(
  userId: string,
  onChange: (threads: CourseChatThread[]) => void
): Unsubscribe {
  const q = query(collection(db, 'courseChats'), where('participantIds', 'array-contains', userId))
  return onSnapshot(q, (snapshot) => {
    const threads = snapshot.docs.map((docSnap) => mapThread(docSnap.id, docSnap.data() as Record<string, unknown>))
    onChange(sortThreadsByLatestMessage(threads))
  })
}

export async function markChatMessagesAsRead(chatId: string, userId: string): Promise<void> {
  const unreadQuery = query(
    collection(db, 'courseChats', chatId, 'messages'),
    where('recipientId', '==', userId),
    where('isRead', '==', false)
  )
  const unreadSnapshot = await getDocs(unreadQuery)
  const batch = writeBatch(db)

  unreadSnapshot.docs.forEach((messageDoc) => {
    batch.update(messageDoc.ref, {
      isRead: true,
      readAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  })

  const chatRef = doc(db, 'courseChats', chatId)
  batch.update(chatRef, {
    [`unreadCountByUser.${userId}`]: 0,
    updatedAt: serverTimestamp(),
  })

  await batch.commit()
}
