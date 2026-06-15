import { useState, useEffect } from 'react';
import { loadMarkdownContent, hasMarkdown } from '@/lib/docs';

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('learnhub-storage') ? JSON.parse(localStorage.getItem('learnhub-storage')!).state?.theme : 'dark') || 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('light', next === 'light');
  };

  return { theme, toggleTheme };
}

export function useScrollSpy(ids: string[], offset = 120) {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (!ids.length) return;
    const observer = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveId(e.target.id);
        }
      },
      { rootMargin: `-${offset}px 0px -80% 0px` }
    );
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids, offset]);

  return activeId;
}

export function useReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const fn = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return progress;
}

export function useMarkdown(path: string) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!path || !hasMarkdown(path)) {
      setLoading(false);
      setError('File not found');
      return;
    }
    let cancelled = false;
    loadMarkdownContent(path)
      .then(md => { if (!cancelled) { setContent(md); setLoading(false); } })
      .catch(e => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [path]);

  return { content, loading, error };
}

export function useDebounce<T>(value: T, delay: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function useKeyboardShortcut(key: string, modifier: 'ctrl' | 'meta' | null, callback: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = modifier === 'ctrl' ? e.ctrlKey : modifier === 'meta' ? e.metaKey : true;
      if (mod && e.key === key) { e.preventDefault(); callback(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, modifier, callback]);
}

export function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);
  return pos;
}
