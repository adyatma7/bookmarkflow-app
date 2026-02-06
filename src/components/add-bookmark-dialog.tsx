
"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { useForm as useHookForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { collection, serverTimestamp, doc } from "firebase/firestore"
import { useFirestore } from "@/firebase"
import { addDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { STATUS_OPTIONS, type ReadLength } from "@/types/bookmark"
import { summarizeBookmark } from "@/ai/flows/auto-summarize-bookmark"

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

const formSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["to-read", "reading", "done"]),
  tags: z.string().optional(),
})

const DEMO_USER_ID = "demo-user"

export function AddBookmarkDialog() {
  const [open, setOpen] = React.useState(false)
  const db = useFirestore()

  const form = useHookForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
      title: "",
      description: "",
      status: "to-read",
      tags: "",
    },
  })

  const getReadLength = (text: string): ReadLength => {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length
    if (wordCount < 200) return "Short"
    if (wordCount <= 600) return "Medium"
    return "Long"
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db) return;

    const tagsArray = values.tags 
      ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean) 
      : []

    const colRef = collection(db, "users", DEMO_USER_ID, "bookmarks")
    
    // Determine source text for read length (Priority: description > title)
    const sourceText = values.description || values.title
    const readLength = getReadLength(sourceText)

    // 1. Add the document synchronously with calculated readLength
    const docPromise = addDocumentNonBlocking(colRef, {
      url: values.url,
      title: values.title,
      description: values.description || "",
      status: values.status,
      readLength,
      tags: tagsArray,
      aiSummary: null,
      userId: DEMO_USER_ID,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    setOpen(false)
    form.reset()

    // 2. Trigger AI processing asynchronously
    const docRef = await docPromise
    if (docRef) {
      summarizeBookmark({ url: values.url }).then((result) => {
        if (result) {
          const combinedTags = Array.from(new Set([...tagsArray, ...result.tags]))
          updateDocumentNonBlocking(docRef, {
            aiSummary: {
              shortSummary: result.shortSummary,
              bulletPoints: result.bulletPoints
            },
            tags: combinedTags,
            updatedAt: serverTimestamp(),
          })
        }
      }).catch(err => console.error("AI summarization error:", err))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="font-headline">
          <Plus className="mr-2 h-4 w-4" />
          New Bookmark
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl text-primary">Add Bookmark</DialogTitle>
          <DialogDescription>
            Save a link to your collection. AI will automatically generate a summary.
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
                    <Input placeholder="https://..." {...field} />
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
                    <Input placeholder="Page title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUS_OPTIONS.map(status => (
                        <SelectItem key={status} value={status}>{status}</SelectItem>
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
                    <Input placeholder="work, research, hobby" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Notes..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="w-full">Save Bookmark</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
