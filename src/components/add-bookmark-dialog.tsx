"use client"

import * as React from "react"
import { Plus, Loader2, Sparkles } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { summarizeBookmark } from "@/ai/flows/auto-summarize-bookmark"
import { CATEGORIES, type Category } from "@/types/bookmark"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

const formSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string(),
  tags: z.string().optional(),
})

export function AddBookmarkDialog() {
  const [open, setOpen] = React.useState(false)
  const [isSummarizing, setIsSummarizing] = React.useState(false)
  const [summary, setSummary] = React.useState("")

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
      title: "",
      description: "",
      category: "General",
      tags: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      let finalSummary = summary
      if (!finalSummary && values.url) {
        setIsSummarizing(true)
        const result = await summarizeBookmark({ url: values.url })
        finalSummary = result.summary
        setIsSummarizing(false)
      }

      const tagsArray = values.tags ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean) : []

      await addDoc(collection(db, "bookmarks"), {
        url: values.url,
        title: values.title,
        description: values.description || "",
        summary: finalSummary,
        category: values.category as Category,
        tags: tagsArray,
        createdAt: Date.now(),
      })

      setOpen(false)
      form.reset()
      setSummary("")
    } catch (error) {
      console.error("Error adding bookmark:", error)
    }
  }

  const handleSummarize = async () => {
    const url = form.getValues("url")
    if (!url || !z.string().url().safeParse(url).success) {
      form.setError("url", { message: "Enter a valid URL first" })
      return
    }

    setIsSummarizing(true)
    try {
      const result = await summarizeBookmark({ url })
      setSummary(result.summary)
    } catch (error) {
      console.error("Summarization error:", error)
    } finally {
      setIsSummarizing(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="font-headline">
          <Plus className="mr-2 h-4 w-4" />
          Add Bookmark
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl text-primary">Add New Bookmark</DialogTitle>
          <DialogDescription>
            Save a link and let Gemini generate a smart summary for you.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Input placeholder="https://example.com" {...field} />
                      <Button 
                        type="button" 
                        variant="secondary" 
                        size="icon" 
                        title="Auto-summarize"
                        onClick={handleSummarize}
                        disabled={isSummarizing}
                      >
                        {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Bookmark Title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (comma separated)</FormLabel>
                    <FormControl>
                      <Input placeholder="tech, news, logic" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Short Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Quick notes about this link..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {summary && (
              <div className="rounded-md border bg-muted/50 p-3">
                <p className="text-xs font-semibold text-primary mb-1 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> AI Summary
                </p>
                <p className="text-sm italic text-muted-foreground">{summary}</p>
              </div>
            )}
            <DialogFooter>
              <Button type="submit" disabled={isSummarizing} className="w-full">
                {isSummarizing ? "Summarizing..." : "Save Bookmark"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}