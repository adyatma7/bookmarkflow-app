
"use client"

import * as React from "react"
import { BookmarkIcon, Loader2, Search } from "lucide-react"
import { collection, query, orderBy } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import type { Bookmark } from "@/types/bookmark"

import { Input } from "@/components/ui/input"
import { AddBookmarkDialog } from "@/components/add-bookmark-dialog"
import { BookmarkCard } from "@/components/bookmark-card"

const DEMO_USER_ID = "demo-user"

export default function Home() {
  const db = useFirestore()
  const [searchQuery, setSearchQuery] = React.useState("")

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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-xl">
              <BookmarkIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-headline font-bold text-primary tracking-tight">
              Bookmark<span className="text-accent">Flow</span>
            </h1>
          </div>
          <AddBookmarkDialog />
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search bookmarks..." 
            className="pl-10 bg-white border-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading bookmarks...</p>
          </div>
        ) : filteredBookmarks.length > 0 ? (
          <div className="flex flex-col gap-4">
            {filteredBookmarks.map((bookmark) => (
              <BookmarkCard key={bookmark.id} bookmark={bookmark} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-primary/10">
            <h3 className="text-xl font-headline font-semibold text-primary mb-2">No bookmarks found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mb-6">
              Start by adding your first bookmark to your collection.
            </p>
            <AddBookmarkDialog />
          </div>
        )}
      </main>

      <footer className="w-full border-t py-6 text-center text-sm text-muted-foreground">
        BookmarkFlow &bull; Demo User Mode
      </footer>
    </div>
  )
}
