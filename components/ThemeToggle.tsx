'use client'

import { useTheme } from 'next-themes'
import { useState, useEffect } from "react"

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)

  // Determine if dark mode is active
  const isDark = theme === 'dark'

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (isDark) root.classList.add("dark")
    else root.classList.remove("dark")
  }, [isDark])

  const toggle = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setTheme(isDark ? 'light' : 'dark')
    setTimeout(() => setIsAnimating(false), 400)
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div
        style={{
          position: "fixed",
          left: 0,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 50,
          width: 44,
          height: 110,
        }}
      />
    )
  }

  return (
    <div
      onClick={toggle}
      role="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && toggle()}
      style={{
        position: "fixed",
        left: 0,
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 50,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      {/* Track — the pill */}
      <div
        style={{
          width: 44,
          height: 110,
          borderRadius: 99,
          padding: 5,
          background: isDark
            ? "linear-gradient(180deg, #0d2a12 0%, #1a4a20 100%)"
            : "linear-gradient(180deg, #f0f0f0 0%, #ffffff 100%)",
          boxShadow: isDark
            ? "3px 0 0 #0a1f0d, 4px 0 16px rgba(0,0,0,0.5), inset 0 2px 6px rgba(0,0,0,0.6)"
            : "3px 0 0 #326e3a, 4px 0 16px rgba(0,0,0,0.1), inset 0 2px 6px rgba(0,0,0,0.05)",
          transition: "background 0.4s ease, box-shadow 0.4s ease",
          position: "relative",
          overflow: "hidden",
          borderRadius: "0 99px 99px 0",
        }}
      >

        {/* Stars (dark) / Rays (light) decorations */}
        {isDark ? (
          <>
            <Star x={14} y={18} size={4} delay={0} />
            <Star x={28} y={30} size={3} delay={0.15} />
            <Star x={10} y={42} size={3} delay={0.05} />
            <Star x={26} y={55} size={4} delay={0.2} />
            <Star x={14} y={68} size={3} delay={0.1} />
          </>
        ) : (
          <>
            <Ray x={10} y={22} delay={0} />
            <Ray x={28} y={35} delay={0.1} />
            <Ray x={12} y={50} delay={0.05} />
            <Ray x={26} y={64} delay={0.15} />
          </>
        )}

        {/* Sliding knob */}
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            position: "absolute",
            left: 5,
            top: isDark ? 5 : "calc(100% - 39px)",
            transition: "top 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            background: isDark
              ? "radial-gradient(circle at 35% 35%, #c8e6c9, #81c784)"
              : "radial-gradient(circle at 35% 35%, #fff9e6, #83d68e)",
            boxShadow: isDark
              ? "0 3px 0 #326e3a, 0 4px 12px rgba(0,0,0,0.5)"
              : "0 3px 0 #326e3a, 0 4px 12px rgba(255,160,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            transition: "top 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.3s, box-shadow 0.3s",
          }}
        >
          <span style={{
            display: "block",
            transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            transform: isDark ? "rotate(-20deg)" : "rotate(20deg)",
            lineHeight: 1,
          }}>
            {isDark ? "🌙" : "☀️"}
          </span>
        </div>
      </div>

      {/* Bouncy label tab */}
      <div style={{
        position: "absolute",
        bottom: -28,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}>
      </div>
    </div>
  )
}

function Star({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  return (
    <div style={{
      position: "absolute",
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: "50%",
      background: "rgba(255,255,255,0.7)",
      animation: `twinkle 2s ${delay}s ease-in-out infinite`,
      boxShadow: "0 0 3px rgba(255,255,255,0.9)",
    }} />
  )
}

function Ray({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <div style={{
      position: "absolute",
      left: x,
      top: y,
      width: 8,
      height: 2,
      borderRadius: 2,
      background: "rgba(255,255,255,0.5)",
      animation: `pulse 1.5s ${delay}s ease-in-out infinite`,
    }} />
  )
}

// Inject keyframes
if (typeof document !== "undefined") {
  const style = document.createElement("style")
  style.textContent = `
    @keyframes twinkle {
      0%, 100% { opacity: 0.3; transform: scale(0.8); }
      50% { opacity: 1; transform: scale(1.3); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 0.3; width: 6px; }
      50% { opacity: 0.7; width: 10px; }
    }
  `
  if (!document.getElementById("theme-toggle-styles")) {
    style.id = "theme-toggle-styles"
    document.head.appendChild(style)
  }
}