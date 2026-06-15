import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Clock, BookOpen, Flame, Trophy, Calendar, Target } from 'lucide-react';
import { useAppStore } from '@/store';
import { getCategories, getAllFiles } from '@/lib/docs';
import { GlassCard, StatCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

function BarChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-2 h-40">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <motion.div initial={{ height: 0 }} animate={{ height: `${(d.value / max) * 100}%` }}
            transition={{ duration: 0.6, delay: i * 0.05 }}
            className={cn("w-full rounded-t-md min-h-[4px]", d.color)} />
          <span className="text-[10px] text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ completed, total, color }: { completed: number; total: number; color: string }) {
  const pct = total > 0 ? (completed / total) * 100 : 0;
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{Math.round(pct)}%</span>
        <span className="text-[10px] text-muted-foreground">{completed}/{total}</span>
      </div>
    </div>
  );
}

export function AnalyticsPage() {
  const { completedChapters, readingHistory, totalReadingMinutes } = useAppStore();
  const categories = getCategories();
  const totalDocs = getAllFiles().length;

  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map((label, i) => ({
      label,
      value: readingHistory.filter(h => new Date(h.readAt).getDay() === i).length,
      color: 'bg-indigo-500',
    }));
  }, [readingHistory]);

  const categoryStats = categories.map(cat => {
    const files = cat.folders.flatMap((f: any) => f.files);
    const done = files.filter((f: any) => completedChapters.includes(f.path)).length;
    return { ...cat, done, total: files.length };
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Learning Analytics</h1>
        <p className="text-muted-foreground">Track your progress and learning patterns.</p>
      </motion.div>

      <motion.div variants={stagger} initial="hidden" animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div variants={fadeUp}><StatCard label="Total Hours" value={Math.round(totalReadingMinutes / 60)} icon={<Clock className="h-5 w-5 text-info" />} /></motion.div>
        <motion.div variants={fadeUp}><StatCard label="Chapters Done" value={`${completedChapters.length}/${totalDocs}`} icon={<BookOpen className="h-5 w-5 text-success" />} /></motion.div>
        <motion.div variants={fadeUp}><StatCard label="Day Streak" value={Math.min(readingHistory.length, 30)} icon={<Flame className="h-5 w-5 text-orange-500" />} /></motion.div>
        <motion.div variants={fadeUp}><StatCard label="Completion" value={`${totalDocs > 0 ? Math.round((completedChapters.length / totalDocs) * 100) : 0}%`} icon={<Target className="h-5 w-5 text-primary" />} /></motion.div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard>
            <h3 className="font-semibold mb-4 flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> Weekly Activity</h3>
            <BarChart data={weeklyData} />
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <GlassCard>
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Trophy className="h-5 w-5 text-warning" /> Category Progress</h3>
            <div className="space-y-4">
              {categoryStats.map(c => (
                <div key={c.id} className="flex items-center gap-4">
                  <DonutChart completed={c.done} total={c.total} color={c.color} />
                  <div>
                    <div className="font-medium text-sm flex items-center gap-2"><span>{c.icon}</span> {c.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{c.done} of {c.total} chapters</div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <GlassCard>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-info" /> Recent Activity</h3>
          {readingHistory.length > 0 ? (
            <div className="space-y-2">
              {readingHistory.slice(0, 10).map((h) => (
                <div key={h.path + h.readAt} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-success shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{h.title}</span>
                    <span className="text-xs text-muted-foreground ml-2">{h.category}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(h.readAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">No activity recorded yet.</p>
          )}
        </GlassCard>
      </motion.div>
    </div>
  );
}
