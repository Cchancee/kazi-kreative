'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

type LoaderProps = React.ComponentProps<'div'> & {
  /** Kept for backward compatibility – no longer used */
  videoClassName?: string
  src?: string
  showFallback?: boolean
  label?: string
}

// Brand color approximations for SVG (CSS vars don't interpolate reliably in SVG attrs)
const G1 = '#2a7a52' // primary green
const G2 = '#1f5c3e' // darker green
const O1 = '#e06535' // secondary orange
const O2 = '#f57c30' // accent orange

function Loader({ className, label = 'Loading', ...props }: LoaderProps) {
  // Strip video-only props so they don't land on the div
  const { videoClassName: _v, src: _s, showFallback: _sf, ...rest } = props as LoaderProps

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      data-slot="loader"
      className={cn('flex flex-col items-center justify-center h-screen gap-3', className)}
      {...rest}
    >
      <style>{`
        @keyframes la-float  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
        @keyframes la-cursor { 0%,49%{opacity:1} 50%,100%{opacity:0} }
        @keyframes la-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }

        .la-main { animation: la-float  3s   ease-in-out infinite; }
        .la-cur  { animation: la-cursor 1s   step-start  infinite; }
        .la-d1   { animation: la-bounce 0.7s ease-in-out infinite 0s; }
        .la-d2   { animation: la-bounce 0.7s ease-in-out infinite 0.14s; }
        .la-d3   { animation: la-bounce 0.7s ease-in-out infinite 0.28s; }
      `}</style>

      <svg
        width="200"
        height="200"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* soft ambient glow */}
        <circle cx="100" cy="100" r="82" fill={G1} fillOpacity="0.06" />

        {/* ─── LAPTOP (centre, floating) ─── */}
        <g className="la-main">
          {/* screen bezel */}
          <rect x="45" y="55" width="110" height="76" rx="10" fill={G1} />
          {/* screen face */}
          <rect x="49" y="59" width="102" height="68" rx="7" fill="#ffffff" />
          {/* screen tint */}
          <rect x="49" y="59" width="102" height="68" rx="7" fill={G1} fillOpacity="0.05" />

          {/* animated wave 1 – orange */}
          <path
            d="M57 78 Q67 70 77 78 Q87 86 97 78 Q107 70 117 78 Q127 86 137 78"
            stroke={O1} strokeWidth="2.8" strokeLinecap="round" fill="none"
            strokeDasharray="112" strokeDashoffset="112"
          >
            <animate attributeName="stroke-dashoffset" values="112;0;112" dur="2.4s" repeatCount="indefinite" />
          </path>

          {/* animated wave 2 – green */}
          <path
            d="M57 93 Q70 84 83 93 Q96 102 109 93 Q122 84 137 90"
            stroke={G1} strokeWidth="2.2" strokeLinecap="round" fill="none"
            strokeDasharray="104" strokeDashoffset="104"
          >
            <animate attributeName="stroke-dashoffset" values="104;0;104" dur="2.4s" begin="0.6s" repeatCount="indefinite" />
          </path>

          {/* animated wave 3 – accent */}
          <path
            d="M57 107 Q67 101 79 107 Q91 113 103 107 Q115 101 127 107"
            stroke={O2} strokeWidth="1.8" strokeLinecap="round" fill="none"
            strokeDasharray="86" strokeDashoffset="86"
          >
            <animate attributeName="stroke-dashoffset" values="86;0;86" dur="2.4s" begin="1.2s" repeatCount="indefinite" />
          </path>

          {/* blinking cursor */}
          <rect className="la-cur" x="129" y="103" width="3" height="14" rx="1.5" fill={G1} />

          {/* keyboard base */}
          <rect x="30" y="129" width="140" height="13" rx="6" fill={G1} />
          {/* touchpad */}
          <rect x="80" y="132" width="40" height="7" rx="3.5" fill={G2} />
        </g>

      </svg>

      {/* bouncing dots */}
      <div className="flex gap-2 items-end h-6">
        <div className="la-d1 w-2.5 h-2.5 rounded-full bg-primary" />
        <div className="la-d2 w-2.5 h-2.5 rounded-full bg-secondary" />
        <div className="la-d3 w-2.5 h-2.5 rounded-full bg-primary" />
      </div>

      <p className="text-sm font-fredoka text-muted-foreground">{label}</p>
    </div>
  )
}

export { Loader }
