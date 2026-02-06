
import { Timestamp } from "firebase/firestore";

export type BookmarkStatus = 'to-read' | 'reading' | 'done';

export interface AiSummary {
  shortSummary: string;
  bulletPoints: string[];
}

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  description: string;
  status: BookmarkStatus;
  tags: string[];
  aiSummary: AiSummary | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const STATUS_OPTIONS: BookmarkStatus[] = ['to-read', 'reading', 'done'];
