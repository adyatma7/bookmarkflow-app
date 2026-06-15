"use client"

import * as React from "react"
import { useForm as useHookForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Edit2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { updateBookmarkDetails } from "@/actions/bookmarks"
import type { Bookmark, BookmarkStatus } from "@/types/bookmark"
import { STATUS_OPTIONS } from "@/types/bookmark"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet"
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
  title: z.string().min(1, "Title is required"),
  url: z.string().optional(),
  status: z.enum(["to-read", "reading", "done"]),
  description: z.string().optional(),
  tags: z.string().optional(),
})

interface EditBookmarkSheetProps {
  bookmark: Bookmark
  trigger?: React.ReactNode
}

export function EditBookmarkSheet({ bookmark, trigger }: EditBookmarkSheetProps) {
  const [open, setOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const form = useHookForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: bookmark.title,
      url: bookmark.url || "",
      status: bookmark.status,
      description: bookmark.description || "",
      tags: bookmark.tags.join(", "),
    },
  })

  // Reset form when opened with new bookmark data
  React.useEffect(() => {
    if (open) {
      form.reset({
        title: bookmark.title,
        url: bookmark.url || "",
        status: bookmark.status,
        description: bookmark.description || "",
        tags: bookmark.tags.join(", "),
      })
    }
  }, [open, bookmark, form])

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const tags = values.tags
      ? values.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : []

    setIsSubmitting(true)
    try {
      await updateBookmarkDetails(bookmark.id, {
        title: values.title,
        url: values.url || undefined,
        status: values.status as BookmarkStatus,
        description: values.description ?? "",
        tags,
      })
      
      setOpen(false)
      toast({ title: "Success", description: "Bookmark updated successfully." })
      window.dispatchEvent(new Event('bookmark-updated'))
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update bookmark."
      toast({ title: "Error", description: message, variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <Edit2 className="h-4 w-4" />
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="sm:max-w-[425px] overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="font-headline text-2xl text-primary">Edit Bookmark</SheetTitle>
          <SheetDescription>
            Update the details and manual notes for this bookmark.
          </SheetDescription>
        </SheetHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Bookmark title" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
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
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add manual notes here..." 
                      className="min-h-[150px] resize-y" 
                      {...field} 
                      disabled={isSubmitting} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="pt-4 flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
