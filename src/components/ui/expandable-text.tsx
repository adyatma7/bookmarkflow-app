"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface ExpandableTextProps extends React.HTMLAttributes<HTMLDivElement> {
  lines?: number
  children: React.ReactNode
}

export function ExpandableText({ lines = 2, children, className, ...props }: ExpandableTextProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [isOverflowing, setIsOverflowing] = React.useState(false)
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return

    const checkOverflow = () => {
      // Check if content naturally exceeds the clamped height
      setIsOverflowing(el.scrollHeight > el.clientHeight + 2)
    }

    checkOverflow()
    window.addEventListener("resize", checkOverflow)
    return () => window.removeEventListener("resize", checkOverflow)
  }, [children, lines])

  return (
    <div className={cn("relative flex flex-col items-start gap-1", className)} {...props}>
      <div
        ref={contentRef}
        className="overflow-hidden w-full"
        style={
          !isExpanded
            ? {
                display: "-webkit-box",
                WebkitLineClamp: lines,
                WebkitBoxOrient: "vertical",
              }
            : undefined
        }
      >
        {children}
      </div>
      {(isOverflowing || isExpanded) && (
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setIsExpanded(!isExpanded)
          }}
          className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-wider"
        >
          {isExpanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  )
}
