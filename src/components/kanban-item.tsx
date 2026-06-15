"use client"

import * as React from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { Bookmark } from "@/types/bookmark"
import { ExternalLink, Tag, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface KanbanItemProps {
  bookmark: Bookmark
  isOverlay?: boolean
}

export function KanbanItem({ bookmark, isOverlay }: KanbanItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: bookmark.id,
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "bg-card border p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-primary/30 transition-colors group",
        isDragging && "opacity-30",
        isOverlay && "shadow-xl border-primary/50 rotate-2 scale-105 cursor-grabbing"
      )}
    >
      <div className="flex items-center justify-between gap-1 mb-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 text-[9px] bg-muted/40 px-1.5 py-0.5 text-muted-foreground font-medium cursor-help">
                <BookOpen className="h-2.5 w-2.5" />
                {bookmark.readLength || '< 1 min'}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-[10px]">Estimated reading length based on saved notes</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="flex items-center gap-1">
          <a
            href={`/read/${bookmark.id}`}
            className="text-muted-foreground hover:text-primary p-0.5"
            onClick={(e) => e.stopPropagation()}
            title="Read Document"
          >
            <BookOpen className="h-2.5 w-2.5" />
          </a>
          {bookmark.url ? (
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary p-0.5"
              onClick={(e) => e.stopPropagation()}
              title="Open External Link"
            >
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ) : null}
        </div>
      </div>

      <div className="flex items-start justify-between gap-2 mb-1">
        <h4 className="font-semibold text-sm leading-tight text-foreground group-hover:text-primary transition-colors">
          {bookmark.title}
        </h4>
      </div>

      {!bookmark.aiSummary ? (
        <p className="text-[9px] text-muted-foreground italic mb-2">
          No summary
        </p>
      ) : (
        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 mb-2 italic">
          {bookmark.aiSummary.shortSummary}
        </p>
      )}

      {bookmark.tags && bookmark.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {bookmark.tags.slice(0, 3).map((tag) => (
            <div
              key={tag}
              className="flex items-center gap-1 text-[9px] bg-muted px-1.5 py-0.5 text-muted-foreground"
            >
              <Tag className="h-2 w-2" />
              {tag}
            </div>
          ))}
          {bookmark.tags.length > 3 && (
            <span className="text-[9px] text-muted-foreground">+{bookmark.tags.length - 3}</span>
          )}
        </div>
      )}
    </div>
  )
}