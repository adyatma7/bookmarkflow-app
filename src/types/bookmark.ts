export type Category = 'General' | 'Work' | 'Tech' | 'Design' | 'Learning' | 'Entertainment' | 'Finance';

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  description: string;
  summary: string;
  category: Category;
  tags: string[];
  createdAt: number;
}

export const CATEGORIES: Category[] = ['General', 'Work', 'Tech', 'Design', 'Learning', 'Entertainment', 'Finance'];