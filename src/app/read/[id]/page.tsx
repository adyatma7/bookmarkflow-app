import { prisma } from "@/lib/db"
import { prismaToUi } from "@/lib/bookmark-mapper"
import { notFound } from "next/navigation"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import { ArrowLeft, BookOpen, Clock, Tag } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ExpandableText } from "@/components/ui/expandable-text"
import { format } from "date-fns"

export default async function ReadBookmarkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const record = await prisma.bookmark.findUnique({
    where: { id }
  })

  if (!record) {
    notFound()
  }

  const bookmark = prismaToUi(record)

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/" 
              className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 p-1.5 rounded-lg">
                <BookOpen className="h-4 w-4 text-primary" />
              </div>
              <h1 className="text-xl font-headline font-semibold text-primary truncate max-w-[200px] sm:max-w-[400px]">
                {bookmark.title}
              </h1>
            </div>
          </div>
          <Badge variant={bookmark.status === 'done' ? 'secondary' : 'default'} className="capitalize">
            {bookmark.status}
          </Badge>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <article className="bg-card shadow-sm border border-primary/10 p-8 sm:p-12">
          
          <div className="mb-10 pb-10 border-b border-primary/10">
            <h1 className="text-3xl sm:text-4xl font-headline font-bold text-foreground mb-4 leading-tight">
              {bookmark.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {format(bookmark.createdAt, "MMMM d, yyyy")}
              </span>
              <span className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded-md text-foreground/80 font-medium">
                <BookOpen className="h-4 w-4" />
                {bookmark.readLength} Read
              </span>
            </div>

            {bookmark.description && (
              <p className="text-lg text-muted-foreground leading-relaxed">
                {bookmark.description}
              </p>
            )}

            {bookmark.tags && bookmark.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6">
                {bookmark.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 border-none">
                    <Tag className="h-3 w-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {bookmark.aiSummary && (
            <div className="mb-12 bg-accent/5 rounded-xl p-6 border border-accent/10">
              <h3 className="text-sm font-bold uppercase tracking-wider text-accent mb-4 flex items-center gap-2">
                <span className="bg-accent text-white p-1 rounded-md shadow-sm">AI</span>
                Executive Summary
              </h3>
              <ExpandableText lines={3} className="mb-4">
                <p className="text-lg text-foreground/90 font-medium leading-relaxed">
                  {bookmark.aiSummary.shortSummary}
                </p>
              </ExpandableText>
              
              {bookmark.aiSummary.bulletPoints.length > 0 && (
                <ExpandableText lines={4}>
                  <ul className="space-y-2">
                    {bookmark.aiSummary.bulletPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                        <span className="text-accent font-bold mt-0.5">•</span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </ExpandableText>
              )}
            </div>
          )}

          <div className="prose prose-slate prose-lg max-w-none">
            {record.raw_text ? (
              <ReactMarkdown>{record.raw_text}</ReactMarkdown>
            ) : (
              <p className="text-muted-foreground italic text-center py-12">
                No text content could be extracted for this bookmark.
              </p>
            )}
          </div>
          
        </article>
      </main>
    </div>
  )
}
