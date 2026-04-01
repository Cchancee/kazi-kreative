import React from "react"
import type { Metadata, Viewport } from 'next'
import { Fredoka as Fredoka_One, Poppins, DynaPuff, Nunito, Baloo_2 } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from '@/context/AuthContext'
import Script from 'next/script'
import './globals.css'
import { Toaster } from "sonner"
import { CookieBanner } from '@/components/CookieBanner'
import { GoogleOneTap } from '@/components/auth/GoogleOneTap'

const poppins = Poppins({ weight: ["400", "600", "700"], subsets: ["latin"] });
const dynapuff = DynaPuff({ weight: ["400", "600", "700"], subsets: ["latin"] });
const fredoka = Fredoka_One({ weight: ["400", "600", "700"], subsets: ["latin"] });
const nunito = Nunito({ weight: ["400", "600", "700", "800"], subsets: ["latin"] });
const baloo2 = Baloo_2({ weight: ["400", "600", "700", "800"], subsets: ["latin"] });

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
      <head>
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      </head>
      <body className={`antialiased bg-background text-text`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <GoogleOneTap />
            <main className="">
              {children}
            </main>
          </AuthProvider>
        </ThemeProvider>
          <Toaster richColors position="top-right" />
          <CookieBanner />
        <Analytics />
      </body>
    </html>
  )
}
