"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { useForm as useHookForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { STATUS_OPTIONS, type Bookmark, type BookmarkStatus } from "@/types/bookmark"
import { submitBookmarkFiles, submitBookmarkUrl } from "@/actions/bookmarks"
import { useToast } from "@/hooks/use-toast"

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
  url: z.string().optional(),
  status: z.enum(["to-read", "reading", "done"]),
  description: z.string().optional(),
  tags: z.string().optional(),
})

interface AddBookmarkDialogProps {
  onAdd?: (bookmark: Bookmark) => void
}

export function AddBookmarkDialog({ onAdd }: AddBookmarkDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [files, setFiles] = React.useState<File[]>([])
  const { toast } = useToast()

  const form = useHookForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
      status: "to-read",
      description: "",
      tags: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const tags = values.tags
      ? values.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : []

    const url = values.url?.trim() ?? ""

    if (!url && files.length === 0) {
      toast({
        title: "Nothing to save",
        description: "Enter a URL or upload a PDF/image.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      let bookmark: Bookmark

      if (files.length > 0) {
        const formData = new FormData()
        files.forEach((file) => formData.append("files", file))
        formData.append("status", values.status)
        if (values.description) formData.append("description", values.description)
        if (tags.length > 0) formData.append("tags", JSON.stringify(tags))

        const settings = localStorage.getItem("bookmarkflow-user-settings")
        if (settings) {
          formData.append("settings", settings)
        }

        bookmark = await submitBookmarkFiles(formData)
      } else {
        const parsed = z.string().url().safeParse(url)
        if (!parsed.success) {
          form.setError("url", { message: "Please enter a valid URL" })
          return
        }

        const settingsString = localStorage.getItem("bookmarkflow-user-settings")
        const settings = settingsString ? JSON.parse(settingsString) : undefined

        bookmark = await submitBookmarkUrl({
          url,
          status: values.status as BookmarkStatus,
          description: values.description,
          tags,
          settings,
        })
      }

      onAdd?.(bookmark)
      setOpen(false)
      form.reset()
      setFiles([])
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to save bookmark."
      toast({ title: "Error", description: message, variant: "destructive" })
    } finally {
      setIsSubmitting(false)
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
            Paste a URL or upload a PDF/image. Content is extracted locally and summarized by AI.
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
                    <Input placeholder="https://..." {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>Or upload PDF / image(s)</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <Input
                    type="file"
                    multiple
                    accept=".pdf,image/*"
                    disabled={isSubmitting}
                    onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                  />
                  {files.length > 0 && (
                    <p className="text-xs text-muted-foreground italic pl-1">
                      {files.length} file(s) selected
                    </p>
                  )}
                </div>
              </FormControl>
            </FormItem>
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Notes..." className="resize-none" {...field} disabled={isSubmitting} />
                  </FormControl>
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
                    <Input placeholder="work, research, hobby" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Bookmark"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
