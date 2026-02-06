
"use client"

import * as React from "react"
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import type { Bookmark } from "@/types/bookmark"
import { KanbanItem } from "./kanban-item"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, SortAsc, SortDesc, Type } from "lucide-react"

type SortOption = "newest" | "oldest" | "title"

interface KanbanColumnProps {
  id: string
  title: string
  bookmarks: Bookmark[]
}

export function KanbanColumn({ id, title, bookmarks }: KanbanColumnProps) {
  const [sortBy, setSortBy] = React.useState<SortOption>("newest")
  const { setNodeRef } = useDroppable({
    id: id,
  })

  const sortedBookmarks = React.useMemo(() => {
    return [...bookmarks].sort((a, b) => {
      if (sortBy === "title") {
        return a.title.localeCompare(b.title)
      }

      // Handle Firestore Timestamps safely
      const getMillis = (ts: any) => {
        if (!ts) return 0
        if (typeof ts.toMillis === 'function') return ts.toMillis()
        if (ts.seconds) return ts.seconds * 1000
        return new Date(ts).getTime()
      }

      const timeA = getMillis(a.createdAt)
      const timeB = getMillis(b.createdAt)

      if (sortBy === "newest") {
        return timeB - timeA
      }
      if (sortBy === "oldest") {
        return timeA - timeB
      }
      return 0
    })
  }, [bookmarks, sortBy])

  const getSortIcon = () => {
    switch (sortBy) {
      case "newest": return <SortDesc className="h-3.5 w-3.5 mr-2" />
      case "oldest": return <SortAsc className="h-3.5 w-3.5 mr-2" />
      case "title": return <Type className="h-3.5 w-3.5 mr-2" />
      default: return <ArrowUpDown className="h-3.5 w-3.5 mr-2" />
    }
  }

  return (
    <div className="flex flex-col bg-muted/30 rounded-xl border border-primary/5 min-h-[500px]">
      <div className="p-4 border-b flex items-center justify-between bg-white rounded-t-xl">
        <div className="flex items-center gap-2">
          <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-primary">
            {title}
          </h3>
          <Badge variant="secondary" className="rounded-md">
            {bookmarks.length}
          </Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
              <ArrowUpDown className="h-4 w-4" />
              <span className="sr-only">Sort {title}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={() => setSortBy("newest")} className="text-xs">
              <SortDesc className="h-3.5 w-3.5 mr-2" />
              Newest First
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortBy("oldest")} className="text-xs">
              <SortAsc className="h-3.5 w-3.5 mr-2" />
              Oldest First
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSortBy("title")} className="text-xs">
              <Type className="h-3.5 w-3.5 mr-2" />
              Title (A-Z)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div ref={setNodeRef} className="flex-1 p-3 flex flex-col gap-3">
        <SortableContext items={sortedBookmarks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {sortedBookmarks.map((bookmark) => (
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
