export type Tag = '工作' | '生活' | '学习' | '待办' | string;

export interface Memo {
  id: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  targetDate?: number;
  tags: Tag[];
  isPinned: boolean;
  isFavorite: boolean;
  isCompleted: boolean;
  reminderTime?: number;
}

export type Theme = 'light' | 'dark';
export type FontSize = 'small' | 'medium' | 'large';

export interface AppState {
  memos: Memo[];
  theme: Theme;
  fontSize: FontSize;
}
