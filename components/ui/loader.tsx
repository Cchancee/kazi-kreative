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
const G3 = '#e8f5ee' // light green tint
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
        @keyframes la-float   { 0%,100%{transform:translateY(0)}  50%{transform:translateY(-9px)} }
        @keyframes la-float-b { 0%,100%{transform:translateY(0)}  50%{transform:translateY(-7px)} }
        @keyframes la-spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes la-sparkle { 0%,100%{opacity:0;transform:scale(0)} 45%,55%{opacity:1;transform:scale(1)} }
        @keyframes la-cursor  { 0%,49%{opacity:1} 50%,100%{opacity:0} }
        @keyframes la-bounce  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }

        .la-main { animation: la-float   3s   ease-in-out infinite; }
        .la-a    { animation: la-float-b 2.4s ease-in-out infinite 0s; }
        .la-b    { animation: la-float   2.8s ease-in-out infinite 0.5s; }
        .la-c    { animation: la-float-b 3.2s ease-in-out infinite 1s; }
        .la-d    { animation: la-float   2.6s ease-in-out infinite 0.8s; }

        .la-sp1  { animation: la-sparkle 2.2s ease-in-out infinite 0s; }
        .la-sp2  { animation: la-sparkle 2.2s ease-in-out infinite 0.55s; }
        .la-sp3  { animation: la-sparkle 2.2s ease-in-out infinite 1.1s; }
        .la-sp4  { animation: la-sparkle 2.2s ease-in-out infinite 1.65s; }

        .la-cur  { animation: la-cursor  1s  step-start infinite; }
        .la-d1   { animation: la-bounce  0.7s ease-in-out infinite 0s; }
        .la-d2   { animation: la-bounce  0.7s ease-in-out infinite 0.14s; }
        .la-d3   { animation: la-bounce  0.7s ease-in-out infinite 0.28s; }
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

        {/* ─── PENCIL (top-left) ─── */}
        <g className="la-a" transform="translate(24, 20)">
          {/* eraser */}
          <rect x="9" y="0"  width="12" height="9"  rx="4"   fill={O1} />
          {/* metal band */}
          <rect x="9" y="8"  width="12" height="5"          fill="#c8b8a8" />
          {/* body */}
          <rect x="9" y="12" width="12" height="38"         fill={O2} />
          {/* body stripe */}
          <rect x="9" y="12" width="5"  height="38"         fill={O1} />
          {/* wooden tip cone */}
          <path d="M9 50 L21 50 L15 62 Z" fill="#f5e8c0" />
          {/* graphite lead */}
          <path d="M13 56 L17 56 L15 62 Z" fill={G2} />
        </g>

        {/* ─── PAINT PALETTE (top-right) ─── */}
        <g className="la-b" transform="translate(148, 16)">
          {/* palette body */}
          <ellipse cx="20" cy="20" rx="20" ry="17" fill="#ffffff" stroke={O1} strokeWidth="2.5" />
          {/* thumb hole */}
          <circle cx="12" cy="26" r="6" fill="#fafafa" stroke={O1} strokeWidth="2" />
          {/* paint blobs */}
          <circle cx="9"  cy="11" r="4.5" fill={G1} />
          <circle cx="20" cy="6"  r="4.5" fill={O1} />
          <circle cx="31" cy="11" r="4.5" fill={O2} />
          <circle cx="33" cy="23" r="3.5" fill={G1} fillOpacity="0.75" />
        </g>

        {/* ─── OPEN BOOK (bottom-left) ─── */}
        <g className="la-c" transform="translate(12, 143)">
          {/* left page */}
          <path d="M2 8 Q20 2 36 8 L36 38 Q20 32 2 36 Z" fill={G3} stroke={G1} strokeWidth="2.2" />
          {/* right page */}
          <path d="M36 8 Q52 2 70 8 L70 36 Q52 32 36 38 Z" fill="#ffffff" stroke={G1} strokeWidth="2.2" />
          {/* spine */}
          <line x1="36" y1="8" x2="36" y2="38" stroke={G1} strokeWidth="2.5" />
          {/* left page lines */}
          <line x1="10" y1="17" x2="30" y2="15" stroke={G1} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
          <line x1="10" y1="23" x2="30" y2="21" stroke={G1} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
          <line x1="10" y1="29" x2="24" y2="27" stroke={G1} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
          {/* right page lines */}
          <line x1="42" y1="15" x2="62" y2="17" stroke={O1} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
          <line x1="42" y1="21" x2="62" y2="23" stroke={O1} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
        </g>

        {/* ─── SPINNING STAR (bottom-right) ─── */}
        <g transform="translate(152, 143)">
          <g style={{ animation: 'la-spin 5s linear infinite', transformOrigin: '19px 18px' }}>
            <path d="M19 4 L22 13 L32 12 L24.5 18.5 L28 28 L19 22 L10 28 L13.5 18.5 L6 12 L16 13 Z" fill={O1} />
            <circle cx="19" cy="18" r="5" fill={O2} fillOpacity="0.65" />
          </g>
        </g>

        {/* ─── SPARKLES ─── */}
        {/* 4-arm diamond sparkle shape, centred at (0,0) in local space */}
        <g className="la-sp1" transform="translate(100, 22)"  style={{ transformOrigin: '0px 0px' }}>
          <path d="M0-8 L1.8-1.8 L8 0 L1.8 1.8 L0 8 L-1.8 1.8 L-8 0 L-1.8-1.8Z" fill={O2} />
        </g>
        <g className="la-sp2" transform="translate(175, 90)"  style={{ transformOrigin: '0px 0px' }}>
          <path d="M0-5 L1.2-1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2-1.2Z" fill={G1} />
        </g>
        <g className="la-sp3" transform="translate(20, 108)"  style={{ transformOrigin: '0px 0px' }}>
          <path d="M0-5 L1.2-1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2-1.2Z" fill={O1} />
        </g>
        <g className="la-sp4" transform="translate(113, 182)" style={{ transformOrigin: '0px 0px' }}>
          <path d="M0-6 L1.5-1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5-1.5Z" fill={G1} />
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
