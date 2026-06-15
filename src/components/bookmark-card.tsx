"use client"

import * as React from "react"
import { ExternalLink, Trash2, Tag, Clock, Sparkles, BookOpen } from "lucide-react"
import type { Bookmark, BookmarkStatus } from "@/types/bookmark"
import { deleteBookmark, updateBookmarkStatus } from "@/actions/bookmarks"
import { format } from "date-fns"

import { Card, CardTitle } from "@/components/ui/card"
import { ExpandableText } from "@/components/ui/expandable-text"
import { EditBookmarkSheet } from "@/components/edit-bookmark-sheet"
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
  onDelete?: (id: string) => void
  onStatusChange?: (id: string, status: BookmarkStatus) => void
}

export function BookmarkCard({ bookmark, onDelete, onStatusChange }: BookmarkCardProps) {
  const handleDelete = () => {
    onDelete?.(bookmark.id)
    deleteBookmark(bookmark.id).catch((error) => {
      console.error("[bookmark-card] Failed to delete:", error)
    })
  }

  const handleStatusChange = (newStatus: BookmarkStatus) => {
    const previous = bookmark.status
    onStatusChange?.(bookmark.id, newStatus)
    updateBookmarkStatus(bookmark.id, newStatus).catch((error) => {
      console.error("[bookmark-card] Failed to update status:", error)
      onStatusChange?.(bookmark.id, previous)
    })
  }

  const formattedDate = React.useMemo(() => {
    try {
      if (!bookmark.createdAt) return ""
      return format(bookmark.createdAt, "MMM d, yyyy")
    } catch {
      return "Recently"
    }
  }, [bookmark.createdAt])

  return (
    <Card className="group border-primary/10 hover:border-primary/30 transition-all bg-card shadow-sm overflow-hidden">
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
                      {bookmark.readLength || '< 1 min'} Read
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Estimated reading length based on extracted content</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> {formattedDate}
              </span>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <EditBookmarkSheet bookmark={bookmark} />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <CardTitle className="font-headline text-lg mb-1 leading-tight hover:text-primary transition-colors">
            {bookmark.url ? (
              <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                {bookmark.title}
                <ExternalLink className="h-3 w-3 inline opacity-50" />
              </a>
            ) : (
              bookmark.title
            )}
          </CardTitle>

          {bookmark.description && (
            <ExpandableText lines={2} className="mt-2 text-sm text-muted-foreground">
              {bookmark.description}
            </ExpandableText>
          )}

          <div className="mt-4 bg-muted p-3 border border-border">
            <div className="flex items-center gap-2 mb-2 text-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">AI Insight</span>
            </div>

            {!bookmark.aiSummary ? (
              <p className="text-xs text-muted-foreground italic py-1">
                No AI summary available.
              </p>
            ) : (
              <ExpandableText lines={4}>
                <div className="space-y-2">
                  <p className="text-sm text-foreground/90 leading-relaxed italic">
                    &ldquo;{bookmark.aiSummary.shortSummary}&rdquo;
                  </p>
                  {bookmark.aiSummary.bulletPoints.length > 0 && (
                    <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1 pl-1">
                      {bookmark.aiSummary.bulletPoints.map((point, idx) => (
                        <li key={idx} className="leading-snug">{point}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </ExpandableText>
            )}
          </div>

          {bookmark.tags && bookmark.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
              {bookmark.tags.map(tag => (
                <div key={tag} className="flex items-center gap-1 text-[10px] bg-muted px-2 py-0.5 text-muted-foreground">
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
              <SelectTrigger className="h-8 text-xs bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(status => (
                  <SelectItem key={status} value={status} className="text-xs">{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full flex flex-col gap-2">
            {bookmark.url && (
              <Button variant="outline" size="sm" className="w-full text-xs h-8" asChild>
                <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
                  Open Link
                </a>
              </Button>
            )}
            <Button variant="default" size="sm" className="w-full text-xs h-8 bg-primary hover:bg-primary/90" asChild>
              <a href={`/read/${bookmark.id}`}>
                Read Document
              </a>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
