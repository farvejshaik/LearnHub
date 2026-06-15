import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, CheckCircle2, Circle, ArrowRight, Layers, Clock } from 'lucide-react';
import { useAppStore } from '@/store';
import { getCategories } from '@/lib/docs';
import { GlassCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';

function RoadmapNode({ folder, index }: { folder: any; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const { completedChapters } = useAppStore();
  const done = folder.files.filter((f: any) => completedChapters.includes(f.path)).length;
  const total = folder.files.length;
  const pct = total > 0 ? (done / total) * 100 : 0;
  const allDone = done === total && total > 0;

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }} className="relative flex gap-4">
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0 transition-all z-10",
          allDone ? "bg-success/20 border-success text-success" :
            done > 0 ? "bg-primary/20 border-primary text-primary" :
              "bg-white/5 border-white/10 text-muted-foreground"
        )}>
          {allDone ? <CheckCircle2 className="h-5 w-5" /> : <span className="text-xs font-bold">{index + 1}</span>}
        </div>
        {index < 20 && <div className="w-px flex-1 bg-white/10 min-h-[20px]" />}
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <button onClick={() => setExpanded(!expanded)} className="text-left group w-full">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-base group-hover:text-primary transition-colors">{folder.title}</h3>
            <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.15 }}>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </motion.div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden flex-1 max-w-[200px]">
              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, delay: index * 0.05 }}
                className={cn("h-full rounded-full", allDone ? "bg-success" : "bg-primary")} />
            </div>
            <span className="text-xs text-muted-foreground">{done}/{total}</span>
          </div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
              <div className="mt-3 space-y-0.5 ml-1">
                {folder.files.map((file: any) => {
                  const isComplete = completedChapters.includes(file.path);
                  return (
                    <Link key={file.path} to={file.path}
                      className="flex items-center gap-2 py-1.5 px-3 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-white/[0.03] transition-colors group">
                      {isComplete
                        ? <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                        : <Circle className="h-3.5 w-3.5 shrink-0 opacity-20 group-hover:opacity-60" />}
                      <span>{file.title}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function RoadmapsPage() {
  const [active, setActive] = useState('python-backend');
  const categories = getCategories();
  const cat = categories.find(c => c.id === active);
  const { completedChapters } = useAppStore();
  const totalDone = cat ? cat.folders.flatMap((f: any) => f.files).filter((f: any) => completedChapters.includes(f.path)).length : 0;
  const totalAll = cat?.totalFiles || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Learning Roadmaps</h1>
        <p className="text-muted-foreground">Structured learning paths from beginner to advanced.</p>
      </motion.div>

      {/* Roadmap Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 -mx-4 px-4">
        {categories.map(c => (
          <button key={c.id} onClick={() => setActive(c.id)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all",
              active === c.id
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25"
                : "glass text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
            )}>
            <span>{c.icon}</span> {c.name}
          </button>
        ))}
      </div>

      {cat && (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <GlassCard padding="p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg">
                  {cat.icon}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{cat.name}</h2>
                  <p className="text-sm text-muted-foreground">{cat.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-6 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Layers className="h-4 w-4" /> {cat.folders.length} topics
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-4 w-4" /> {totalAll} chapters
                </div>
                <div className="flex items-center gap-1.5 text-success">
                  <CheckCircle2 className="h-4 w-4" /> {totalDone} completed
                </div>
              </div>

              <div className="space-y-0">
                {cat.folders.map((folder: any, i: number) => (
                  <RoadmapNode key={folder.name} folder={folder} index={i} />
                ))}
              </div>
            </GlassCard>
          </div>

          <div className="space-y-4">
            <GlassCard>
              <h3 className="font-semibold mb-3">Overview</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Topics</span><span className="font-medium">{cat.folders.length}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Chapters</span><span className="font-medium">{totalAll}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Completed</span><span className="font-medium text-success">{totalDone}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Remaining</span><span className="font-medium">{totalAll - totalDone}</span></div>
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="font-semibold mb-3">Quick Links</h3>
              <div className="space-y-1">
                {cat.folders.slice(0, 8).map((f: any) => (
                  <Link key={f.name} to={f.files[0]?.path || '#'}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                    <ArrowRight className="h-3 w-3" /> {f.title}
                  </Link>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
