"use client"

import * as React from "react"
import { BookmarkIcon, Search, LayoutList, LayoutGrid, Database, Sparkles } from "lucide-react"
import type { Bookmark } from "@/types/bookmark"
import { getBookmarks, seedSampleBookmarks, searchBookmarks } from "@/actions/bookmarks"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AddBookmarkDialog } from "@/components/add-bookmark-dialog"
import { SettingsDialog } from "@/components/settings-dialog"
import { BookmarkCard } from "@/components/bookmark-card"
import { KanbanBoard } from "@/components/kanban-board"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"

export default function Home() {
  const [bookmarks, setBookmarks] = React.useState<Bookmark[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [view, setView] = React.useState<"list" | "kanban">("list")

  React.useEffect(() => {
    const savedView = localStorage.getItem("bookmarkflow-view")
    if (savedView === "list" || savedView === "kanban") {
      setView(savedView)
    }
  }, [])

  const handleViewChange = (v: string) => {
    setView(v as "list" | "kanban")
    localStorage.setItem("bookmarkflow-view", v)
  }

  const loadBookmarks = React.useCallback(async (query: string = "") => {
    setIsLoading(true)
    try {
      const data = query ? await searchBookmarks(query) : await getBookmarks()
      setBookmarks(data)
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const delay = setTimeout(() => {
      loadBookmarks(searchQuery)
    }, 300) // 300ms debounce
    return () => clearTimeout(delay)
  }, [loadBookmarks, searchQuery])

  React.useEffect(() => {
    const handleUpdate = () => {
      loadBookmarks(searchQuery)
    }
    window.addEventListener('bookmark-updated', handleUpdate)
    return () => window.removeEventListener('bookmark-updated', handleUpdate)
  }, [loadBookmarks, searchQuery])

  const filteredBookmarks = bookmarks; // Rename or just pass bookmarks down directly

  const handleAddSamples = async () => {
    setIsLoading(true)
    try {
      const data = await seedSampleBookmarks()
      setBookmarks(data)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddBookmark = (bookmark: Bookmark) => {
    setBookmarks((prev) => [bookmark, ...prev.filter((b) => b.id !== bookmark.id)])
  }

  const handleDeleteBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id))
  }

  const handleStatusChange = (id: string, status: Bookmark["status"]) => {
    setBookmarks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-xl">
              <BookmarkIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-headline font-bold text-primary tracking-tight">
              Bookmark<span className="text-muted-foreground">Flow</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={handleAddSamples} className="hidden sm:flex items-center gap-2 text-muted-foreground hover:text-primary">
              <Database className="h-4 w-4" />
              Add Samples
            </Button>
            <AddBookmarkDialog onAdd={handleAddBookmark} />
            <SettingsDialog />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search bookmarks..."
              className="pl-10 bg-background border-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Tabs value={view} onValueChange={handleViewChange} className="w-full md:w-auto">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="list" className="flex items-center gap-2">
                <LayoutList className="h-4 w-4" />
                List
              </TabsTrigger>
              <TabsTrigger value="kanban" className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" />
                Kanban
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          view === "list" ? (
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex border border-border p-4 gap-4 bg-card h-[200px]">
                  <div className="flex-1 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                  <Skeleton className="w-48 h-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex flex-col border border-border bg-muted/30 p-4 h-[500px]">
                  <Skeleton className="h-8 w-1/2 mb-6" />
                  <div className="space-y-3">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                </div>
              ))}
            </div>
          )
        ) : filteredBookmarks.length > 0 ? (
          <>
            {view === "list" ? (
              <div className="flex flex-col gap-4">
                {filteredBookmarks.map((bookmark) => (
                  <BookmarkCard
                    key={bookmark.id}
                    bookmark={bookmark}
                    onDelete={handleDeleteBookmark}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            ) : (
              <KanbanBoard
                bookmarks={filteredBookmarks}
                onStatusChange={handleStatusChange}
              />
            )}
          </>
        ) : (
          <div className="text-center py-24 bg-card border-2 border-dashed border-primary/10 flex flex-col items-center">
            <div className="bg-primary/5 p-4 rounded-full mb-4">
              <Sparkles className="h-8 w-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-headline font-semibold text-primary mb-2">No bookmarks found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mb-8">
              Start by adding your first bookmark or load some sample data to see BookmarkFlow in action.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <AddBookmarkDialog onAdd={handleAddBookmark} />
              <Button variant="outline" onClick={handleAddSamples} className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                Add Sample Data
              </Button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t py-6 text-center text-sm text-muted-foreground">
        BookmarkFlow &bull; Local-First Mode
      </footer>
    </div>
  )
}
