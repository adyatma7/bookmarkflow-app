"use client"

import { ExternalLink, Trash2, Tag, Calendar, Sparkles } from "lucide-react"
import { deleteDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Bookmark } from "@/types/bookmark"
import { format } from "date-fns"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface BookmarkCardProps {
  bookmark: Bookmark
}

export function BookmarkCard({ bookmark }: BookmarkCardProps) {
  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, "bookmarks", bookmark.id))
    } catch (error) {
      console.error("Error deleting bookmark:", error)
    }
  }

  return (
    <Card className="group relative flex flex-col h-full hover:shadow-lg transition-all duration-300 border-primary/10 hover:border-primary/30 bg-white">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <Badge variant="secondary" className="mb-2 bg-secondary text-secondary-foreground">
            {bookmark.category}
          </Badge>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardTitle className="font-headline text-xl line-clamp-2 leading-tight">
          {bookmark.title}
        </CardTitle>
        <CardDescription className="text-xs flex items-center gap-1 text-muted-foreground">
          <Calendar className="h-3 w-3" /> {format(bookmark.createdAt, "MMM d, yyyy")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-3 pb-2">
        {bookmark.description && (
          <p className="text-sm text-foreground/80 line-clamp-3">
            {bookmark.description}
          </p>
        )}
        {bookmark.summary && (
          <div className="mt-3 rounded-lg border bg-background/50 p-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-1">
              <Sparkles className="h-3 w-3 text-primary/30" />
            </div>
            <p className="text-xs font-medium text-primary mb-1">Gemini Summary</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {bookmark.summary}
            </p>
          </div>
        )}
        {bookmark.tags && bookmark.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-2">
            {bookmark.tags.map(tag => (
              <div key={tag} className="flex items-center gap-1 text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                <Tag className="h-2 w-2" />
                {tag}
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-0">
        <Button variant="outline" className="w-full mt-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors" asChild>
          <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
            Visit Site <ExternalLink className="ml-2 h-3 w-3" />
          </a>
        </Button>
      </CardFooter>
    </Card>
  )
}