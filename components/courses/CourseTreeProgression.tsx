'use client'

import { Lock, CheckCircle2, Star, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import ThemeToggle from '../ThemeToggle'

export interface TreeNode {
  id: string
  title: string
  completed: boolean
  locked: boolean
  isChapter?: boolean
  color?: 'green' | 'orange' | 'yellow' | 'lime' | 'blue'
}

interface CourseTreeProgressionProps {
  nodes: TreeNode[]
  onSelectNode: (nodeId: string) => void
  selectedNodeId?: string
  sectionTitle?: string
}

const nodeColors = {
  green:  { main: '#58cc02', shadow: '#3ea500', ring: 'rgba(88,204,2,0.5)'    },
  orange: { main: '#ff9600', shadow: '#cc7800', ring: 'rgba(255,150,0,0.5)'   },
  yellow: { main: '#ffd700', shadow: '#cc9900', ring: 'rgba(255,215,0,0.5)'   },
  lime:   { main: '#84cc16', shadow: '#5a9a0f', ring: 'rgba(132,204,22,0.5)'  },
  blue:   { main: '#1cb0f6', shadow: '#0e86be', ring: 'rgba(28,176,246,0.5)'  },
}

// Zigzag X positions as fractions of container width (0 = left edge, 1 = right edge)
const ZIGZAG: number[] = [
  0.50, // center
  0.70, // right
  0.80, // far right
  0.70, // right
  0.50, // center
  0.30, // left
  0.20, // far left
  0.30, // left
]

export function CourseTreeProgression({
  nodes,
  onSelectNode,
  selectedNodeId,
  sectionTitle,
}: CourseTreeProgressionProps) {
  const NODE_W  = 148
  const NODE_H  = 52
  const ROW_H   = 110
  const TOP_PAD = sectionTitle ? 70 : 40
  const BOT_PAD = 50

  const totalH = TOP_PAD + nodes.length * ROW_H + BOT_PAD

  // First non-completed, non-locked node is the active/current one
  const activeIndex = nodes.findIndex((n) => !n.completed && !n.locked)

  const laid = nodes.map((node, i) => ({
    node,
    cx: ZIGZAG[i % ZIGZAG.length], // fraction [0..1]
    cy: TOP_PAD + i * ROW_H + ROW_H / 2,
    i,
  }))

  return (
    <div
      className="relative w-full select-none"
      style={{ height: totalH, minHeight: 400 }}
    >
      <ThemeToggle />
      {/* Background gradient - fixed to viewport */}
    <div className="fixed inset-0 bg-gradient-to-b from-sky-200 via-blue-100 to-emerald-100 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950 pointer-events-none" style={{ zIndex: 0 }} />
      {/* Decorative clouds - fixed to viewport */}
      {([
        { top: '4%',  left: '2%',   w: 100, o: 0.70 },
        { top: '9%',  right: '4%',  w: 80,  o: 0.60 },
        { top: '33%', left: '1%',   w: 70,  o: 0.50 },
        { top: '55%', right: '3%',  w: 90,  o: 0.55 },
        { top: '74%', left: '5%',   w: 65,  o: 0.45 },
      ] as Array<{ top: string; left?: string; right?: string; w: number; o: number }>).map((c, i) => (
        <div
          key={i}
          className="fixed pointer-events-none"
          style={{ top: c.top, left: c.left, right: c.right, opacity: c.o, zIndex: 1 }}
        >
          <svg
            width={c.w}
            height={c.w * 0.45}
            viewBox="0 0 120 55"
            className="text-white dark:text-slate-600"
            style={{ opacity: c.o }}  // move opacity here from parent div
          >
            <circle cx="22" cy="40" r="18" fill="currentColor" />
            <circle cx="50" cy="25" r="26" fill="currentColor" />
            <circle cx="82" cy="38" r="18" fill="currentColor" />
            <rect   x="4"  y="40" width="96" height="16" fill="currentColor" />
          </svg>
        </div>
      ))} 

      {/* Section header banner */}
      {sectionTitle && (
        <div className="absolute left-1/2 -translate-x-1/2 z-10" style={{ top: 14 }}>
          <div
            className="bg-green-500 text-white text-[11px] font-black uppercase tracking-widest px-6 py-2.5 rounded-2xl whitespace-nowrap"
            style={{ boxShadow: '0 4px 0 #3a8c00' }}
          >
            {sectionTitle}
          </div>
        </div>
      )}

      {/* SVG connecting lines */}
      <svg
        className="absolute inset-0 pointer-events-none"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        style={{ zIndex: 2 }}
      >
        {laid.map(({ cx, cy, i }) => {
          if (i === laid.length - 1) return null
          const next = laid[i + 1]

          // Use foreignObject trick: pass cx as percentage strings
          // We can't do calc() in SVG, so we render these via a foreignObject overlay instead.
          // Instead, keep SVG coords as percentages — SVG supports % in x/y for lines.
          return (
            <line
              key={i}
              x1={`${cx * 100}%`}
              y1={cy}
              x2={`${next.cx * 100}%`}
              y2={next.cy}
              stroke={nodes[i].completed ? '#58cc02' : '#d4d4d4'}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={nodes[i].completed ? undefined : '10 8'}
            />
          )
        })}
      </svg>

      <div className="fixed inset-0 pointer-events-none hidden dark:block" style={{ zIndex: 1 }}>
        {[[10,8],[25,20],[60,5],[75,15],[88,9],[40,3],[55,18],[15,30]].map(([l,t],i) => (
          <div key={i} className="absolute w-1 h-1 rounded-full bg-white opacity-70" style={{ left: `${l}%`, top: `${t}%` }} />
        ))}
      </div>

      {/* Node pills */}
      {laid.map(({ node, cx, cy, i }) => {
        const isActive   = i === activeIndex
        const isSelected = selectedNodeId === node.id
        const color      = node.isChapter ? 'yellow' : (node.color ?? 'green')
        const colors     = nodeColors[color]
        const w = node.isChapter ? NODE_W + 14 : NODE_W
        const h = node.isChapter ? NODE_H + 8  : NODE_H

        return (
            <div
              key={node.id}
              className="absolute"
              style={{
                left: `calc(${cx * 100}% - ${w / 2}px)`,
                top:  cy - h / 2,
                width: w,
                zIndex: 5,
              }}
            >
            {/* START tooltip */}
            {isActive && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none">
                <div className="bg-gray-800 text-white text-[10px] font-black tracking-widest px-3 py-1.5 rounded-lg uppercase whitespace-nowrap">
                  START
                </div>
                <div
                  className="w-0 h-0"
                  style={{
                    borderLeft:  '6px solid transparent',
                    borderRight: '6px solid transparent',
                    borderTop:   '6px solid #1f2937',
                  }}
                />
              </div>
            )}

            <button
              onClick={() => !node.locked && onSelectNode(node.id)}
              disabled={node.locked}
              className={cn(
                'relative w-full rounded-full font-black text-xs transition-all duration-200 overflow-hidden',
                !node.locked && 'hover:brightness-110 hover:scale-105 cursor-pointer active:scale-95',
                node.locked && 'cursor-not-allowed',
                isActive && 'animate-bounce',
              )}
              style={{
                height: h,
                background: node.locked ? '#e5e5e5' : colors.main,
                color:      node.locked ? '#aaa'    : 'white',
                boxShadow: node.locked
                  ? '0 6px 0 #b8b8b8'
                  : isSelected
                    ? `0 6px 0 ${colors.shadow}, 0 0 0 4px white, 0 0 0 8px ${colors.ring}`
                    : `0 6px 0 ${colors.shadow}`,
              }}
            >
              {/* Gloss */}
              {!node.locked && (
                <span className="absolute inset-x-5 top-2 h-2 rounded-full bg-white/30 pointer-events-none" />
              )}

              <span className="relative flex items-center justify-center gap-2 px-4 h-full">
                <span className="leading-tight tracking-tight">{node.title}</span>
              </span>
            </button>
          </div>
        )
      })}
    </div>
  )
}
