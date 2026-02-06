import { Timestamp } from "firebase/firestore";

export type BookmarkStatus = 'to-read' | 'reading' | 'done';
export type ReadLength = 'Short' | 'Medium' | 'Long';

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
  readLength: ReadLength;
  wordCount: number;
  tags: string[];
  aiSummary: AiSummary | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const STATUS_OPTIONS: BookmarkStatus[] = ['to-read', 'reading', 'done'];
