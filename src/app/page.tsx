"use client"

import * as React from "react"
import { Search, Library, SlidersHorizontal, LayoutGrid, List as ListIcon, Loader2, BookmarkIcon } from "lucide-react"
import { collection, query, onSnapshot, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { CATEGORIES, type Bookmark, type Category } from "@/types/bookmark"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AddBookmarkDialog } from "@/components/add-bookmark-dialog"
import { BookmarkCard } from "@/components/bookmark-card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  const [bookmarks, setBookmarks] = React.useState<Bookmark[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All")
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")

  React.useEffect(() => {
    const q = query(collection(db, "bookmarks"), orderBy("createdAt", "desc"))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bmarks: Bookmark[] = []
      snapshot.forEach((doc) => {
        bmarks.push({ id: doc.id, ...doc.data() } as Bookmark)
      })
      setBookmarks(bmarks)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const filteredBookmarks = bookmarks.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         b.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         b.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = selectedCategory === "All" || b.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-xl">
              <BookmarkIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-headline font-bold text-primary tracking-tight">
              Bookmark<span className="text-accent">Flow</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <AddBookmarkDialog />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Toolbar */}
        <section className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by title, description, or tags..." 
              className="pl-10 bg-white border-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-primary/20">
              <Library className="h-4 w-4 text-primary" />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[140px] border-none shadow-none focus:ring-0">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Categories</SelectItem>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "grid" | "list")}>
              <TabsList className="bg-white border border-primary/20">
                <TabsTrigger value="grid" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                  <LayoutGrid className="h-4 w-4" />
                </TabsTrigger>
                <TabsTrigger value="list" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                  <ListIcon className="h-4 w-4" />
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </section>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">Fetching your collection...</p>
          </div>
        ) : filteredBookmarks.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
            : "flex flex-col gap-4"}>
            {filteredBookmarks.map((bookmark) => (
              <BookmarkCard key={bookmark.id} bookmark={bookmark} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border-2 border-dashed border-primary/10">
            <div className="bg-secondary/30 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-primary/40" />
            </div>
            <h3 className="text-xl font-headline font-semibold text-primary mb-2">No bookmarks found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto">
              Try adjusting your search or category filters, or add a new bookmark to get started.
            </p>
            <div className="mt-6">
              <AddBookmarkDialog />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t text-center">
        <p className="text-sm text-muted-foreground">
          BookmarkFlow &copy; {new Date().getFullYear()} &bull; Smart organization for the modern web.
        </p>
      </footer>
    </div>
  )
}