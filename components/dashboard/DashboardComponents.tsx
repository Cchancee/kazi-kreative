'use client'

import { useState, ReactNode, ElementType } from 'react'

// ─── StatCard Component ───────────────────────────────────────────────────────
export function StatCard({ Icon, iconColor, iconBg, value, label }: {
  Icon: ElementType
  iconColor: string
  iconBg: string
  value: string | number
  label: string
}) {
  return (
    <div className="bg-card rounded-2xl border-2 border-border p-5 flex items-center gap-4 flex-1 min-w-[130px] shadow-[0_3px_0_hsl(var(--border))]">
      <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className={iconColor} strokeWidth={2.5} />
      </div>
      <div>
        <div className="text-2xl font-black text-foreground leading-none">{value}</div>
        <div className="text-xs font-bold text-muted-foreground mt-1">{label}</div>
      </div>
    </div>
  )
}

// ─── Chip Component ───────────────────────────────────────────────────────────
export function Chip({ Icon, iconColor, bg, label }: {
  Icon: ElementType
  iconColor: string
  bg: string
  label: string
}) {
  return (
    <div className={`inline-flex items-center gap-1.5 ${bg} rounded-full px-2.5 py-1`}>
      <Icon size={11} className={iconColor} strokeWidth={2.5} />
      <span className={`text-[11px] font-extrabold ${iconColor}`}>{label}</span>
    </div>
  )
}

// ─── PressButton Component ────────────────────────────────────────────────────
export function PressButton({ 
  onClick, 
  bg, 
  shadow, 
  textColor = 'text-white', 
  border, 
  children, 
  fullWidth = true,
  disabled = false,
}: {
  onClick: () => void
  bg: string
  shadow: string
  textColor?: string
  border?: string
  children: ReactNode
  fullWidth?: boolean
  disabled?: boolean
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  
  const getTransform = () => {
    if (isPressed) return 'translateY(3px)'
    if (isHovered) return 'translateY(-1px)'
    return ''
  }
  
  const getBoxShadow = () => {
    if (isPressed) return 'none'
    if (isHovered) return `0 5px 0 hsl(var(--${shadow}))`
    return `0 4px 0 hsl(var(--${shadow}))`
  }
  
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`${bg} ${textColor} rounded-xl px-[18px] py-[11px] text-[13px] font-extrabold cursor-pointer w-full flex items-center justify-center gap-2 font-sans transition-[transform,box-shadow] duration-[0.08s] disabled:opacity-50 disabled:cursor-not-allowed`}
      style={{
        transform: getTransform(),
        boxShadow: getBoxShadow(),
        border: border || 'none',
      }}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setIsPressed(false)
      }}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
    >
      {children}
    </button>
  )
}

// ─── DashboardHeader Component ────────────────────────────────────────────────
export function DashboardHeader({ 
  title, 
  subtitle, 
  children 
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
      <div>
        <h1 className="text-primary text-2xl font-black m-0">{title}</h1>
        {subtitle && <p className="text-muted-foreground text-sm mt-1">{subtitle}</p>}
      </div>
      {children && <div className="flex gap-2.5 flex-wrap">{children}</div>}
    </div>
  )
}

// ─── DashboardCard Component ──────────────────────────────────────────────────
export function DashboardCard({ 
  children, 
  className = '',
  accent = false,
  accentColor = 'primary'
}: {
  children: ReactNode
  className?: string
  accent?: boolean
  accentColor?: 'primary' | 'secondary'
}) {
  return (
    <div 
      className={`bg-card rounded-2xl border-2 border-border shadow-[0_4px_0_hsl(var(--border))] flex flex-col overflow-hidden transition-all duration-150 hover:-translate-y-1 hover:shadow-[0_8px_0_hsl(var(--border))] ${className}`}
    >
      {accent && <div className={`h-1 ${accentColor === 'secondary' ? 'bg-secondary' : 'bg-primary'}`} />}
      {children}
    </div>
  )
}

// ─── SectionHeading Component ─────────────────────────────────────────────────
export function SectionHeading({ 
  Icon, 
  iconColor, 
  iconBg, 
  children, 
  count 
}: {
  Icon: ElementType
  iconColor: string
  iconBg: string
  children: ReactNode
  count: number
}) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div className={`w-7 h-7 rounded-xl ${iconBg} flex items-center justify-center`}>
        <Icon size={15} className={iconColor} strokeWidth={2.5} />
      </div>
      <span className="text-[15px] font-black text-foreground">{children}</span>
      <span className={`text-[11px] font-extrabold ${iconColor} ${iconBg} rounded-full px-2.5 py-0.5`}>
        {count}
      </span>
    </div>
  )
}

// ─── DashboardTable Component ─────────────────────────────────────────────────
export function DashboardTable({ 
  headers, 
  rows,
  className = ''
}: {
  headers: string[]
  rows: (string | number | ReactNode)[][]
  className?: string
}) {
  return (
    <div className={`bg-card rounded-2xl border-2 border-border overflow-hidden shadow-[0_3px_0_hsl(var(--border))] ${className}`}>
      <table className="w-full">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            {headers.map((header, i) => (
              <th key={i} className="px-6 py-3 text-left text-xs font-extrabold text-foreground">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="border-b border-border last:border-b-0 hover:bg-muted/40 transition-colors">
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="px-6 py-4 text-sm text-foreground">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Stats Grid Component ─────────────────────────────────────────────────────
export function StatsGrid({ 
  children 
}: {
  children: ReactNode
}) {
  return (
    <div className="flex gap-3 mb-8 flex-wrap">
      {children}
    </div>
  )
}

// ─── Content Grid Component ───────────────────────────────────────────────────
export function ContentGrid({ 
  children,
  cols = 3,
  className = ''
}: {
  children: ReactNode
  cols?: 1 | 2 | 3 | 4
  className?: string
}) {
  const colClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  }[cols]
  
  return (
    <div className={`grid ${colClass} gap-4 ${className}`}>
      {children}
    </div>
  )
}
