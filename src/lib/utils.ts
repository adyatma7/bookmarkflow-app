import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { ReadLength } from "@/types/bookmark"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getReadLength(text: string): ReadLength {
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length
  if (wordCount < 200) return "Short"
  if (wordCount <= 600) return "Medium"
  return "Long"
}
