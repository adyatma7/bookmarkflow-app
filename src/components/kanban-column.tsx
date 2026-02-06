"use client"

import * as React from "react"
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import type { Bookmark } from "@/types/bookmark"
import { KanbanItem } from "./kanban-item"
import { Badge } from "@/components/ui/badge"

interface KanbanColumnProps {
  id: string
  title: string
  bookmarks: Bookmark[]
}

export function KanbanColumn({ id, title, bookmarks }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: id,
  })

  return (
    <div className="flex flex-col bg-muted/30 rounded-xl border border-primary/5 min-h-[500px]">
      <div className="p-4 border-b flex items-center justify-between bg-white rounded-t-xl">
        <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-primary">
          {title}
        </h3>
        <Badge variant="secondary" className="rounded-md">
          {bookmarks.length}
        </Badge>
      </div>

      <div ref={setNodeRef} className="flex-1 p-3 flex flex-col gap-3">
        <SortableContext items={bookmarks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {bookmarks.map((bookmark) => (
            <KanbanItem key={bookmark.id} bookmark={bookmark} />
          ))}
          {bookmarks.length === 0 && (
            <div className="h-24 rounded-lg border-2 border-dashed border-primary/5 flex items-center justify-center text-xs text-muted-foreground italic">
              Drop bookmarks here
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  )
}
