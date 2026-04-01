'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Cookie, X } from 'lucide-react'

const STORAGE_KEY = 'kazi_cookie_consent'

export function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) setVisible(true)
  }, [])

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    setVisible(false)
  }

  const decline = () => {
    localStorage.setItem(STORAGE_KEY, 'declined')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 inset-x-0 z-[100] p-4 font-['Nunito',sans-serif]">
      <div className="max-w-3xl mx-auto bg-card border-2 border-border rounded-2xl shadow-[0_4px_0_hsl(var(--border))] p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Cookie className="w-5 h-5 text-primary" />
        </div>

        <p className="flex-1 text-sm font-semibold text-muted-foreground leading-relaxed">
          We use cookies to keep you signed in and improve your experience. By
          continuing you acknowledge our{' '}
          <Link href="/privacy" className="text-primary font-extrabold hover:underline">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link href="/eula" className="text-primary font-extrabold hover:underline">
            EULA
          </Link>
          .
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={accept}
            className="px-4 py-2 text-sm font-extrabold text-white bg-primary rounded-xl shadow-[0_3px_0_hsl(var(--primary)/0.5)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all"
          >
            Accept
          </button>
          <button
            onClick={decline}
            className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground"
            aria-label="Decline and close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
