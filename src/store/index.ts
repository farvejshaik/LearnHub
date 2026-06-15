import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getCategories } from '@/lib/docs';

export interface Bookmark {
  path: string;
  title: string;
  category: string;
  addedAt: string;
}

export interface ReadingHistoryItem {
  path: string;
  title: string;
  category: string;
  readAt: string;
  duration?: number;
}

export interface UserProfile {
  name: string;
  avatar: string;
  goal: string;
  preferredRoadmap: string;
}

interface AppState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  searchOpen: boolean;
  profile: UserProfile;
  completedChapters: string[];
  bookmarks: Bookmark[];
  readingHistory: ReadingHistoryItem[];
  dailyStreak: number;
  lastActiveDate: string;
  totalReadingMinutes: number;

  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setSearchOpen: (open: boolean) => void;
  toggleBookmark: (b: Bookmark) => void;
  isBookmarked: (path: string) => boolean;
  markChapterComplete: (path: string) => void;
  isChapterComplete: (path: string) => boolean;
  addToHistory: (item: ReadingHistoryItem) => void;
  updateProfile: (p: Partial<UserProfile>) => void;
  addReadingTime: (minutes: number) => void;
  getStats: () => {
    totalCompleted: number;
    totalBookmarks: number;
    totalHistory: number;
    streak: number;
    totalMinutes: number;
    completionByCategory: Record<string, { completed: number; total: number }>;
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      sidebarOpen: true,
      searchOpen: false,
      profile: { name: 'Developer', avatar: '', goal: 'Master Backend Development', preferredRoadmap: 'python-backend' },
      completedChapters: [],
      bookmarks: [],
      readingHistory: [],
      dailyStreak: 0,
      lastActiveDate: '',
      totalReadingMinutes: 0,

      toggleTheme: () => set(s => {
        const next = s.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.classList.toggle('light', next === 'light');
        return { theme: next };
      }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      setSearchOpen: (open) => set({ searchOpen: open }),

      toggleBookmark: (b) => set(s => ({
        bookmarks: s.bookmarks.some(x => x.path === b.path)
          ? s.bookmarks.filter(x => x.path !== b.path)
          : [...s.bookmarks, b]
      })),

      isBookmarked: (path) => get().bookmarks.some(b => b.path === path),

      markChapterComplete: (path) => set(s => ({
        completedChapters: s.completedChapters.includes(path)
          ? s.completedChapters.filter(p => p !== path)
          : [...s.completedChapters, path]
      })),

      isChapterComplete: (path) => get().completedChapters.includes(path),

      addToHistory: (item) => set(s => {
        const filtered = s.readingHistory.filter(h => h.path !== item.path);
        return { readingHistory: [item, ...filtered].slice(0, 100) };
      }),

      updateProfile: (p) => set(s => ({ profile: { ...s.profile, ...p } })),

      addReadingTime: (minutes) => set(s => ({ totalReadingMinutes: s.totalReadingMinutes + minutes })),

      getStats: () => {
        const s = get();
        const cats = getCategories();
        const completionByCategory: Record<string, { completed: number; total: number }> = {};
        for (const cat of cats) {
          const total = cat.folders.reduce((sum: number, f: any) => sum + f.files.length, 0);
          const completed = cat.folders.flatMap((f: any) => f.files)
            .filter((f: any) => s.completedChapters.includes(f.path)).length;
          completionByCategory[cat.id] = { completed, total };
        }
        return {
          totalCompleted: s.completedChapters.length,
          totalBookmarks: s.bookmarks.length,
          totalHistory: s.readingHistory.length,
          streak: s.dailyStreak,
          totalMinutes: s.totalReadingMinutes,
          completionByCategory,
        };
      },
    }),
    { name: 'learnhub-storage' }
  )
);
