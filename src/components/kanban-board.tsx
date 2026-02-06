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
  DragOverEvent,
  DragEndEvent,
  DefaultAnnouncements,
} from "@dnd-kit/core"
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { doc, serverTimestamp } from "firebase/firestore"
import { useFirestore } from "@/firebase"
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import type { Bookmark, BookmarkStatus } from "@/types/bookmark"
import { KanbanColumn } from "./kanban-column"
import { KanbanItem } from "./kanban-item"

interface KanbanBoardProps {
  bookmarks: Bookmark[]
}

const DEMO_USER_ID = "demo-user"
const COLUMNS: BookmarkStatus[] = ["to-read", "reading", "done"]

export function KanbanBoard({ bookmarks }: KanbanBoardProps) {
  const db = useFirestore()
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

  const handleDragOver = (event: DragOverEvent) => {
    // We don't need logic here since we handle the move on drag end to keep it simple
    // and let Firestore handle the state refresh
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || !db) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeBookmark = bookmarks.find((b) => b.id === activeId)
    if (!activeBookmark) return

    // Find if we dropped over a column or another item
    let newStatus: BookmarkStatus | undefined

    if (COLUMNS.includes(overId as BookmarkStatus)) {
      newStatus = overId as BookmarkStatus
    } else {
      const overBookmark = bookmarks.find((b) => b.id === overId)
      if (overBookmark) {
        newStatus = overBookmark.status
      }
    }

    if (newStatus && newStatus !== activeBookmark.status) {
      const bookmarkRef = doc(db, "users", DEMO_USER_ID, "bookmarks", activeId)
      updateDocumentNonBlocking(bookmarkRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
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
