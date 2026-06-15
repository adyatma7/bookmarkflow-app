"use client"

import * as React from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import type { Bookmark, BookmarkStatus } from "@/types/bookmark"
import { updateBookmarkStatus } from "@/actions/bookmarks"
import { KanbanColumn } from "./kanban-column"
import { KanbanItem } from "./kanban-item"

interface KanbanBoardProps {
  bookmarks: Bookmark[]
  onStatusChange?: (id: string, status: BookmarkStatus) => void
}

const COLUMNS: BookmarkStatus[] = ["to-read", "reading", "done"]

export function KanbanBoard({ bookmarks, onStatusChange }: KanbanBoardProps) {
  const [activeBookmark, setActiveBookmark] = React.useState<Bookmark | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const bookmark = bookmarks.find((b) => b.id === active.id)
    if (bookmark) setActiveBookmark(bookmark)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const dragged = bookmarks.find((b) => b.id === activeId)
    if (!dragged) return

    let newStatus: BookmarkStatus | undefined

    if (COLUMNS.includes(overId as BookmarkStatus)) {
      newStatus = overId as BookmarkStatus
    } else {
      const overBookmark = bookmarks.find((b) => b.id === overId)
      if (overBookmark) {
        newStatus = overBookmark.status
      }
    }

    if (newStatus && newStatus !== dragged.status) {
      onStatusChange?.(activeId, newStatus)
      updateBookmarkStatus(activeId, newStatus).catch((error) => {
        console.error("[kanban-board] Failed to update status:", error)
        onStatusChange?.(activeId, dragged.status)
      })
    }

    setActiveBookmark(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full items-start">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            id={status}
            title={status.replace("-", " ")}
            bookmarks={bookmarks.filter((b) => b.status === status)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeBookmark ? <KanbanItem bookmark={activeBookmark} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  )
}
