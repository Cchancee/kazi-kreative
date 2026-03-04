'use client'

import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { MessagesInboxPage } from '@/components/chat/MessagesInboxPage'
import { Button } from '@/components/ui/button'

function TrainerMessagesInner() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const chatId = searchParams.get('chatId')

  if (!user) return null

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
      return
    }
    router.push('/trainer')
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={handleBack}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>
      <MessagesInboxPage
        userId={user.id}
        userName={user.displayName}
        userRole="trainer"
        initialChatId={chatId}
      />
    </div>
  )
}

export default function TrainerMessagesPage() {
  return (
    <Suspense fallback={null}>
      <TrainerMessagesInner />
    </Suspense>
  )
}
