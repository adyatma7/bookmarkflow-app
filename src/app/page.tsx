
"use client"

import * as React from "react"
import { BookmarkIcon, Loader2, Search, LayoutList, LayoutGrid, Database, Sparkles } from "lucide-react"
import { collection, query, orderBy, serverTimestamp } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import type { Bookmark, ReadLength } from "@/types/bookmark"
import { SAMPLE_BOOKMARKS } from "@/lib/sample-data"
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AddBookmarkDialog } from "@/components/add-bookmark-dialog"
import { BookmarkCard } from "@/components/bookmark-card"
import { KanbanBoard } from "@/components/kanban-board"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const DEMO_USER_ID = "demo-user"

export default function Home() {
  const db = useFirestore()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [view, setView] = React.useState<"list" | "kanban">("list")

  const bookmarksQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, "users", DEMO_USER_ID, "bookmarks"),
      orderBy("createdAt", "desc")
    );
  }, [db]);

  const { data: bookmarks, isLoading } = useCollection<Bookmark>(bookmarksQuery);

  const filteredBookmarks = React.useMemo(() => {
    if (!bookmarks) return [];
    return bookmarks.filter(b => 
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      b.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [bookmarks, searchQuery]);

  const getReadLength = (text: string): ReadLength => {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length
    if (wordCount < 200) return "Short"
    if (wordCount <= 600) return "Medium"
    return "Long"
  }

  const handleAddSamples = () => {
    if (!db) return;
    const colRef = collection(db, "users", DEMO_USER_ID, "bookmarks");
    SAMPLE_BOOKMARKS.forEach((sample) => {
      addDocumentNonBlocking(colRef, {
        ...sample,
        readLength: getReadLength(sample.description || sample.title),
        userId: DEMO_USER_ID,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-xl">
              <BookmarkIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-headline font-bold text-primary tracking-tight">
              Bookmark<span className="text-accent">Flow</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={handleAddSamples} className="hidden sm:flex items-center gap-2 text-muted-foreground hover:text-primary">
              <Database className="h-4 w-4" />
              Add Samples
            </Button>
            <AddBookmarkDialog />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search bookmarks..." 
              className="pl-10 bg-white border-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Tabs value={view} onValueChange={(v) => setView(v as "list" | "kanban")} className="w-full md:w-auto">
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
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading bookmarks...</p>
          </div>
        ) : filteredBookmarks.length > 0 ? (
          <>
            {view === "list" ? (
              <div className="flex flex-col gap-4">
                {filteredBookmarks.map((bookmark) => (
                  <BookmarkCard key={bookmark.id} bookmark={bookmark} />
                ))}
              </div>
            ) : (
              <KanbanBoard bookmarks={filteredBookmarks} />
            )}
          </>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-primary/10 flex flex-col items-center">
            <div className="bg-primary/5 p-4 rounded-full mb-4">
              <Sparkles className="h-8 w-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-headline font-semibold text-primary mb-2">No bookmarks found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mb-8">
              Start by adding your first bookmark or load some sample data to see BookmarkFlow in action.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <AddBookmarkDialog />
              <Button variant="outline" onClick={handleAddSamples} className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                Add Sample Data
              </Button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t py-6 text-center text-sm text-muted-foreground">
        BookmarkFlow &bull; Demo User Mode
      </footer>
    </div>
  )
}
