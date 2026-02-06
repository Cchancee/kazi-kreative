'use client'

import React from "react"

import { Card } from '@/components/ui/card'

interface GamificationWidgetProps {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}

export function GamificationWidget({
  icon,
  label,
  value,
  color,
}: GamificationWidgetProps) {
  return (
    <Card className={`${color} text-white p-6 rounded-2xl border-none shadow-lg hover:shadow-xl transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-90">{label}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className="text-4xl opacity-80">{icon}</div>
      </div>
    </Card>
  )
}
