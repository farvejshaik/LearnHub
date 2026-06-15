import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Clock, Bookmark, Flame, ArrowRight, TrendingUp, Zap, Calendar, Trophy, BarChart3 } from 'lucide-react';
import { useAppStore } from '@/store';
import { getCategories, getAllFiles } from '@/lib/docs';
import { GlassCard, StatCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

function HeatmapGrid() {
  const days = 52 * 7;
  const cells = useMemo(() => {
    const seeded = (seed: number) => {
      let s = seed;
      return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    };
    const rng = seeded(42);
    return Array.from({ length: days }, () => ({
      intensity: rng() > 0.7 ? Math.floor(rng() * 4) : 0,
    }));
  }, [days]);

  return (
    <div className="flex gap-0.5 flex-wrap">
      {cells.map((c, i) => (
        <div key={i} className={cn(
          "w-2.5 h-2.5 rounded-sm transition-colors",
          c.intensity === 0 && "bg-white/[0.03]",
          c.intensity === 1 && "bg-emerald-900/60",
          c.intensity === 2 && "bg-emerald-700/60",
          c.intensity === 3 && "bg-emerald-500/60",
        )} />
      ))}
    </div>
  );
}

function ProgressBar({ value, color = "bg-primary" }: { value: number; color?: string }) {
  return (
    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
      <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
        className={cn("h-full rounded-full", color)} />
    </div>
  );
}

export function DashboardPage() {
  const { completedChapters, bookmarks, readingHistory, profile, totalReadingMinutes } = useAppStore();
  const categories = getCategories();
  const allFiles = getAllFiles();
  const totalDocs = allFiles.length;

  const stats = categories.map(cat => {
    const catFiles = cat.folders.flatMap((f: any) => f.files);
    const done = catFiles.filter((f: any) => completedChapters.includes(f.path)).length;
    return { ...cat, done, total: catFiles.length, pct: catFiles.length > 0 ? Math.round((done / catFiles.length) * 100) : 0 };
  });

  const recentActivity = readingHistory.slice(0, 6);
  const streak = readingHistory.length > 0 ? Math.min(readingHistory.length, 30) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Welcome back, <span className="gradient-text">{profile.name}</span></h1>
        <p className="text-muted-foreground">Continue your learning journey. You're doing great!</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={stagger} initial="hidden" animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div variants={fadeUp}>
          <StatCard label="Chapters Done" value={completedChapters.length} icon={<CheckCircle2 className="h-5 w-5 text-success" />} trend={`${totalDocs} total`} />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatCard label="Bookmarks" value={bookmarks.length} icon={<Bookmark className="h-5 w-5 text-warning" />} />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatCard label="Day Streak" value={streak} icon={<Flame className="h-5 w-5 text-orange-500" />} trend="Keep it up!" />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatCard label="Reading Time" value={`${totalReadingMinutes}m`} icon={<Clock className="h-5 w-5 text-info" />} />
        </motion.div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Roadmap Progress */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-2">
          <GlassCard>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Roadmap Progress</h2>
            </div>
            <div className="space-y-5">
              {stats.map(s => (
                <Link key={s.id} to={s.path} className="group block">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <span>{s.icon}</span> {s.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{s.done}/{s.total} ({s.pct}%)</span>
                  </div>
                  <ProgressBar value={s.pct} color={s.pct === 100 ? 'bg-success' : 'bg-primary'} />
                </Link>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <GlassCard className="h-full">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Zap className="h-5 w-5 text-warning" /> Quick Actions</h2>
            <div className="space-y-2">
              {categories.map(cat => (
                <Link key={cat.id} to={cat.folders[0]?.files[0]?.path || cat.path}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors group">
                  <span className="text-xl">{cat.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium group-hover:text-primary transition-colors">{cat.name}</div>
                    <div className="text-xs text-muted-foreground">{cat.totalFiles} chapters</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
              <Link to="/analytics"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium group-hover:text-primary transition-colors">View Analytics</div>
                  <div className="text-xs text-muted-foreground">Detailed learning stats</div>
                </div>
              </Link>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Activity */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <GlassCard>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Clock className="h-5 w-5 text-info" /> Recent Activity</h2>
            {recentActivity.length > 0 ? (
              <div className="space-y-2">
                {recentActivity.map(h => (
                  <Link key={h.path + h.readAt} to={h.path}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.03] transition-colors group">
                    <BookOpen className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate group-hover:text-primary transition-colors">{h.title}</div>
                      <div className="text-xs text-muted-foreground">{h.category}</div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{new Date(h.readAt).toLocaleDateString()}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No activity yet. Start reading!</p>
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Learning Heatmap */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <GlassCard>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Trophy className="h-5 w-5 text-warning" /> Learning Activity</h2>
            <HeatmapGrid />
            <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground justify-end">
              <span>Less</span>
              {[0, 1, 2, 3].map(i => (
                <div key={i} className={cn("w-2.5 h-2.5 rounded-sm",
                  i === 0 && "bg-white/[0.03]", i === 1 && "bg-emerald-900/60",
                  i === 2 && "bg-emerald-700/60", i === 3 && "bg-emerald-500/60")} />
              ))}
              <span>More</span>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Bookmarks */}
      {bookmarks.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2"><Bookmark className="h-5 w-5 text-warning" /> Bookmarks</h2>
              <Link to="/bookmarks" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {bookmarks.slice(0, 6).map(b => (
                <Link key={b.path} to={b.path}
                  className="flex items-center gap-3 p-3 rounded-xl border border-white/5 hover:bg-white/[0.03] transition-colors">
                  <Bookmark className="h-4 w-4 text-warning shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{b.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{b.category}</div>
                  </div>
                </Link>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}
