"use client"

import * as React from "react"
import { ExternalLink, Trash2, Tag, Clock, Sparkles, Loader2, BookOpen } from "lucide-react"
import { doc, serverTimestamp } from "firebase/firestore"
import { useFirestore } from "@/firebase"
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import type { Bookmark, BookmarkStatus } from "@/types/bookmark"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { STATUS_OPTIONS } from "@/types/bookmark"

interface BookmarkCardProps {
  bookmark: Bookmark
}

const DEMO_USER_ID = "demo-user"

export function BookmarkCard({ bookmark }: BookmarkCardProps) {
  const db = useFirestore()
  const bookmarkRef = db ? doc(db, "users", DEMO_USER_ID, "bookmarks", bookmark.id) : null

  const handleDelete = () => {
    if (bookmarkRef) {
      deleteDocumentNonBlocking(bookmarkRef)
    }
  }

  const handleStatusChange = (newStatus: BookmarkStatus) => {
    if (bookmarkRef) {
      updateDocumentNonBlocking(bookmarkRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
      })
    }
  }

  const formattedDate = React.useMemo(() => {
    try {
      if (!bookmark.createdAt) return ""
      const date = (bookmark.createdAt as any).toDate ? (bookmark.createdAt as any).toDate() : new Date(bookmark.createdAt as any)
      return format(date, "MMM d, yyyy")
    } catch (e) {
      return "Recently"
    }
  }, [bookmark.createdAt])

  return (
    <Card className="group border-primary/10 hover:border-primary/30 transition-all bg-white shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <div className="flex-1 p-5">
          <div className="flex items-start justify-between mb-2">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge 
                variant={bookmark.status === 'done' ? 'secondary' : 'default'}
                className="capitalize"
              >
                {bookmark.status}
              </Badge>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge variant="outline" className="flex items-center gap-1 bg-muted/30 text-muted-foreground font-normal border-none cursor-help">
                      <BookOpen className="h-3 w-3" />
                      {bookmark.readLength || 'Short'} Read
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Estimated reading length based on saved notes</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> {formattedDate}
              </span>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <CardTitle className="font-headline text-lg mb-1 leading-tight hover:text-primary transition-colors">
            <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
              {bookmark.title}
              <ExternalLink className="h-3 w-3 inline opacity-50" />
            </a>
          </CardTitle>

          {bookmark.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
              {bookmark.description}
            </p>
          )}

          {/* AI Summary Section */}
          <div className="mt-4 bg-accent/5 rounded-lg p-3 border border-accent/10">
            <div className="flex items-center gap-2 mb-2 text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">AI Insight</span>
            </div>
            
            {!bookmark.aiSummary ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground italic py-1">
                <Loader2 className="h-3 w-3 animate-spin" />
                AI is generating summary...
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-foreground/90 leading-relaxed italic">
                  "{bookmark.aiSummary.shortSummary}"
                </p>
                {bookmark.aiSummary.bulletPoints.length > 0 && (
                  <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1 pl-1">
                    {bookmark.aiSummary.bulletPoints.map((point, idx) => (
                      <li key={idx} className="leading-snug">{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {bookmark.tags && bookmark.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
              {bookmark.tags.map(tag => (
                <div key={tag} className="flex items-center gap-1 text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                  <Tag className="h-2 w-2" />
                  {tag}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t sm:border-t-0 sm:border-l p-4 sm:w-48 bg-muted/20 flex flex-row sm:flex-col items-center justify-between gap-4">
          <div className="w-full">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1 font-semibold">Change Status</p>
            <Select value={bookmark.status} onValueChange={(v) => handleStatusChange(v as BookmarkStatus)}>
              <SelectTrigger className="h-8 text-xs bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(status => (
                  <SelectItem key={status} value={status} className="text-xs">{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" size="sm" className="w-full text-xs h-8" asChild>
            <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
              Open Link
            </a>
          </Button>
        </div>
      </div>
    </Card>
  )
}