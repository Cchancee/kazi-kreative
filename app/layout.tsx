import React from "react"
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Fredoka as Fredoka_One, Poppins, Playwrite_AR_Guides, DynaPuff } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from '@/context/AuthContext'
import './globals.css'
import { Toaster } from "sonner"

const poppins = Poppins({ weight: ["400", "600", "700"], subsets: ["latin"] });
const dynapuff = DynaPuff({ weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Kazi Kreative - Learn & Grow',
  description: 'A unified platform combining interactive e-learning with professional career guidance',
  generator: 'Kazi Kreative',
  icons: {
    icon: [
      {
        url: '/kazi-small-logo0.png',
        type: 'image/svg+xml',
      },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a1a' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className} font-sans antialiased bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <main className="">
              {children}
            </main>
          </AuthProvider>
        </ThemeProvider>
          <Toaster richColors position="top-right" />

        <Analytics />
      </body>
    </html>
  )
}
