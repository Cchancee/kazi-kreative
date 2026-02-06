'use client'

import { useState } from 'react'
import { ChevronRight, Lock, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface TreeNode {
  id: string
  title: string
  position: 'left' | 'right' | 'center'
  level: number
  completed: boolean
  locked: boolean
  color: 'green' | 'orange' | 'yellow' | 'lime'
}

interface CourseTreeProgressionProps {
  nodes: TreeNode[]
  onSelectNode: (nodeId: string) => void
  selectedNodeId?: string
}

const colorClasses = {
  green: 'bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
  orange: 'bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700',
  yellow: 'bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700',
  lime: 'bg-gradient-to-br from-lime-500 to-lime-600 hover:from-lime-600 hover:to-lime-700',
}

export function CourseTreeProgression({
  nodes,
  onSelectNode,
  selectedNodeId,
}: CourseTreeProgressionProps) {
  const [expandedNodes, setExpandedNodes] = useState<string[]>([])

  const toggleExpanded = (nodeId: string) => {
    setExpandedNodes((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
    )
  }

  const groupedByLevel = nodes.reduce(
    (acc, node) => {
      if (!acc[node.level]) acc[node.level] = []
      acc[node.level].push(node)
      return acc
    },
    {} as Record<number, TreeNode[]>
  )

  const levels = Object.keys(groupedByLevel).map(Number).sort((a, b) => b - a)

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto">
      {/* Tree visualization container */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="relative w-full max-w-4xl">
          {/* Render levels from bottom to top */}
          {levels.map((level, levelIdx) => {
            const levelNodes = groupedByLevel[level]
            const isBottomLevel = levelIdx === levels.length - 1

            return (
              <div key={level} className="mb-24 relative">
                {/* Connecting line to previous level */}
                {!isBottomLevel && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-[-80px] w-1 h-16 bg-gradient-to-b from-amber-700 to-amber-600" />
                )}

                {/* Level nodes */}
                <div className="flex flex-wrap justify-center gap-8">
                  {levelNodes.map((node, nodeIdx) => (
                    <div key={node.id} className="relative flex flex-col items-center">
                      {/* Branch connection */}
                      {levelIdx > 0 && (
                        <>
                          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-1 h-16 bg-gradient-to-b from-amber-700 to-amber-600" />
                          <div
                            className="absolute -top-16 left-1/2 h-1 bg-gradient-to-r from-amber-700 to-amber-600"
                            style={{
                              width: '60px',
                              transform: nodeIdx % 2 === 0 ? 'translateX(-100%)' : 'translateX(0)',
                            }}
                          />
                        </>
                      )}

                      {/* Node button */}
                      <button
                        onClick={() => {
                          onSelectNode(node.id)
                          toggleExpanded(node.id)
                        }}
                        disabled={node.locked}
                        className={cn(
                          'relative px-6 py-3 rounded-full font-bold text-white text-center transition-all transform hover:scale-110 cursor-pointer shadow-lg min-w-[140px]',
                          colorClasses[node.color],
                          node.locked && 'opacity-60 cursor-not-allowed hover:scale-100',
                          selectedNodeId === node.id && 'ring-4 ring-primary ring-offset-2'
                        )}
                      >
                        <div className="flex items-center justify-center gap-2">
                          {node.locked ? (
                            <Lock className="w-4 h-4" />
                          ) : node.completed ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                          <span className="text-sm">{node.title}</span>
                        </div>
                      </button>

                      {/* Expanded content */}
                      {expandedNodes.includes(node.id) && !node.locked && (
                        <div className="mt-4 text-center text-xs text-muted-foreground">
                          <p>Click to explore this chapter</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
