import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/store';
import { useDebounce } from '@/hooks';
import { getAllFiles, getCategories } from '@/lib/docs';
import { cn } from '@/lib/utils';

export function SearchDialog() {
  const { searchOpen, setSearchOpen } = useAppStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounced = useDebounce(query, 150);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
      setQuery('');
      setResults([]);
      setSelectedIdx(0);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!debounced.trim()) { setResults([]); return; }
    const q = debounced.toLowerCase();
    const all = getAllFiles();
    const matched = all.filter(f =>
      f.title.toLowerCase().includes(q) || f.path.toLowerCase().includes(q)
    ).slice(0, 15).map(f => ({ type: 'doc', file: f, score: f.title.toLowerCase().includes(q) ? 10 : 5 }));

    const cats = getCategories().filter(c => c.name.toLowerCase().includes(q))
      .map(c => ({ type: 'category', category: c, score: 10 }));

    setResults([...cats, ...matched].sort((a, b) => b.score - a.score));
    setSelectedIdx(0);
  }, [debounced]);

  const select = (r: any) => {
    if (r.type === 'category') navigate(r.category.path + '/' + r.category.folders[0]?.files[0]?.path.split('/').slice(3).join('/') || '');
    else navigate(r.file.path);
    setSearchOpen(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && results[selectedIdx]) select(results[selectedIdx]);
  };

  const quickActions = [
    { label: 'Python Backend', path: '/docs/python-backend', icon: '🐍' },
    { label: 'Node.js Backend', path: '/docs/node-backend', icon: '🟢' },
    { label: 'DSA with Python', path: '/docs/dsa-python', icon: '🧮' },
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'Roadmaps', path: '/roadmaps', icon: '🗺️' },
  ];

  return (
    <AnimatePresence>
      {searchOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" onClick={() => setSearchOpen(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.96, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }} transition={{ duration: 0.15 }}
            className="fixed top-[12%] left-1/2 -translate-x-1/2 z-[101] w-full max-w-xl">
            <div className="glass-strong rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-white/5">
                <Search className="h-5 w-5 text-muted-foreground shrink-0" />
                <input ref={inputRef} type="text" value={query} onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleKey} placeholder="Search documentation, roadmaps, resources..."
                  className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground text-sm" />
                <kbd className="h-6 flex items-center gap-1 rounded bg-white/10 px-2 font-mono text-[10px] text-muted-foreground">ESC</kbd>
              </div>

              <div className="max-h-[400px] overflow-y-auto p-2">
                {results.length > 0 ? (
                  <ul>
                    {results.map((r, i) => (
                      <li key={r.type === 'category' ? r.category.id : r.file.path}>
                        <button onClick={() => select(r)} onMouseEnter={() => setSelectedIdx(i)}
                          className={cn(
                            "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-colors",
                            i === selectedIdx ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                          )}>
                          {r.type === 'category'
                            ? <span className="text-lg">{r.category.icon}</span>
                            : <FileText className="h-4 w-4 text-muted-foreground shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{r.type === 'category' ? r.category.name : r.file.title}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              {r.type === 'category' ? r.category.description : r.file.category}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : query ? (
                  <div className="py-12 text-center text-muted-foreground text-sm">No results for "{query}"</div>
                ) : (
                  <div className="p-3">
                    <p className="text-xs text-muted-foreground px-2 mb-2 font-medium uppercase tracking-wider">Quick Access</p>
                    <div className="space-y-0.5">
                      {quickActions.map(a => (
                        <button key={a.path} onClick={() => { navigate(a.path); setSearchOpen(false); }}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left hover:bg-white/[0.03] transition-colors">
                          <span className="text-lg">{a.icon}</span>
                          <span className="text-sm">{a.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
