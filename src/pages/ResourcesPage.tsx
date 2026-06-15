import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Video, FileText, ExternalLink, Code, Search, Grid3X3, List, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

const resources = {
  'Python Backend': [
    { title: 'FastAPI Docs', desc: 'Official FastAPI documentation', url: 'https://fastapi.tiangolo.com', type: 'article' },
    { title: 'Python Crash Course', desc: 'Hands-on Python introduction', url: '#', type: 'book' },
    { title: 'Real Python', desc: 'Python tutorials for all levels', url: 'https://realpython.com', type: 'course' },
    { title: 'Full Stack FastAPI Template', desc: 'Production-ready template', url: 'https://github.com/tiangolo/full-stack-fastapi-template', type: 'tool' },
  ],
  'Node.js Backend': [
    { title: 'Node.js Docs', desc: 'Official Node.js documentation', url: 'https://nodejs.org/docs', type: 'article' },
    { title: 'Express.js Guide', desc: 'Express.js web framework', url: 'https://expressjs.com', type: 'article' },
    { title: 'The Odin Project', desc: 'Free full-stack curriculum', url: 'https://theodinproject.com', type: 'course' },
  ],
  'DSA': [
    { title: 'NeetCode', desc: 'LeetCode solutions and patterns', url: 'https://neetcode.io', type: 'course' },
    { title: 'Visualgo', desc: 'Visualize algorithms', url: 'https://visualgo.net', type: 'tool' },
    { title: 'CP-Algorithms', desc: 'Competitive programming algorithms', url: 'https://cp-algorithms.com', type: 'article' },
  ],
};

const typeIcons: Record<string, any> = { book: BookOpen, course: GraduationCap, video: Video, article: FileText, tool: Code };
const typeColors: Record<string, string> = { book: 'text-blue-400 bg-blue-500/10', course: 'text-purple-400 bg-purple-500/10', video: 'text-red-400 bg-red-500/10', article: 'text-green-400 bg-green-500/10', tool: 'text-orange-400 bg-orange-500/10' };

export function ResourcesPage() {
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');

  const allItems = Object.entries(resources).flatMap(([cat, items]) =>
    items.map(i => ({ ...i, category: cat }))
  );
  const filtered = allItems.filter(i =>
    (filter === 'all' || i.type === filter) &&
    (search === '' || i.title.toLowerCase().includes(search.toLowerCase()))
  );

  const types = ['all', 'book', 'course', 'article', 'tool'];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Resources</h1>
        <p className="text-muted-foreground">Curated books, courses, and tools for your learning journey.</p>
      </motion.div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex gap-1.5 overflow-x-auto">
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={cn("px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all",
                filter === t ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground")}>
              {t === 'all' ? 'All' : t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
              className="pl-9 pr-3 py-1.5 text-sm glass rounded-lg bg-transparent outline-none focus:ring-1 focus:ring-primary w-48" />
          </div>
          <button onClick={() => setView('grid')} className={cn("p-2 rounded-lg", view === 'grid' ? "bg-white/10" : "hover:bg-white/5")}><Grid3X3 className="h-4 w-4" /></button>
          <button onClick={() => setView('list')} className={cn("p-2 rounded-lg", view === 'list' ? "bg-white/10" : "hover:bg-white/5")}><List className="h-4 w-4" /></button>
        </div>
      </div>

      <div className={cn(view === 'grid' ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-2")}>
        {filtered.map((r, i) => {
          const Icon = typeIcons[r.type] || FileText;
          const color = typeColors[r.type] || 'text-gray-400 bg-gray-500/10';
          return (
            <motion.a key={r.title} href={r.url} target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={cn("group glass-card rounded-xl transition-all hover:-translate-y-0.5", view === 'list' ? "flex items-center gap-4 p-4" : "p-5")}>
              <div className={cn("rounded-xl flex items-center justify-center shrink-0", color, view === 'list' ? "w-10 h-10" : "w-11 h-11 mb-3")}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm group-hover:text-primary transition-colors truncate">{r.title}</h3>
                  <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{r.desc}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={cn("text-[10px] px-2 py-0.5 rounded-full capitalize font-medium", color)}>{r.type}</span>
                  <span className="text-[10px] text-muted-foreground">{r.category}</span>
                </div>
              </div>
            </motion.a>
          );
        })}
      </div>
    </div>
  );
}
