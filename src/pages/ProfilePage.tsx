import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, CheckCircle2, Bookmark, Clock, Flame, BookOpen } from 'lucide-react';
import { useAppStore } from '@/store';
import { GlassCard } from '@/components/ui/glass-card';
import { getCategories } from '@/lib/docs';

export function ProfilePage() {
  const { profile, updateProfile, completedChapters, bookmarks, readingHistory, totalReadingMinutes } = useAppStore();
  const [name, setName] = useState(profile.name);
  const [goal, setGoal] = useState(profile.goal);
  const [saved, setSaved] = useState(false);

  const categories = getCategories();
  const totalDocs = categories.reduce((s: number, c: any) => s + c.totalFiles, 0);

  const handleSave = () => {
    updateProfile({ name, goal });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Profile</h1>
        <p className="text-muted-foreground">Manage your learning profile.</p>
      </motion.div>

      <div className="grid gap-6">
        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-indigo-500/25">
                {name.charAt(0) || 'D'}
              </div>
              <div>
                <h2 className="text-xl font-bold">{name || 'Developer'}</h2>
                <p className="text-sm text-muted-foreground">{goal}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Learning Goal</label>
                <input type="text" value={goal} onChange={e => setGoal(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" />
              </div>
              <button onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/25">
                {saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Changes</>}
              </button>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Overview */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <GlassCard>
            <h3 className="font-semibold mb-4">Learning Statistics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: <BookOpen className="h-5 w-5 text-success" />, label: 'Chapters Done', value: completedChapters.length },
                { icon: <Bookmark className="h-5 w-5 text-warning" />, label: 'Bookmarks', value: bookmarks.length },
                { icon: <Clock className="h-5 w-5 text-info" />, label: 'Reading Time', value: `${Math.round(totalReadingMinutes / 60)}h` },
                { icon: <Flame className="h-5 w-5 text-orange-500" />, label: 'Activities', value: readingHistory.length },
              ].map(s => (
                <div key={s.label} className="text-center p-3 rounded-xl bg-white/[0.02]">
                  <div className="flex justify-center mb-2">{s.icon}</div>
                  <div className="text-xl font-bold">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <GlassCard>
            <h3 className="font-semibold mb-4">Achievements</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { title: 'First Steps', desc: 'Complete your first chapter', unlocked: completedChapters.length >= 1 },
                { title: 'Bookworm', desc: 'Read 10 chapters', unlocked: completedChapters.length >= 10 },
                { title: 'Collector', desc: 'Save 5 bookmarks', unlocked: bookmarks.length >= 5 },
                { title: 'Dedicated', desc: 'Read for 1 hour', unlocked: totalReadingMinutes >= 60 },
                { title: 'Committed', desc: 'Complete 50 chapters', unlocked: completedChapters.length >= 50 },
                { title: 'Master', desc: 'Complete all chapters', unlocked: completedChapters.length >= totalDocs },
              ].map(a => (
                <div key={a.title} className={`p-3 rounded-xl text-center transition-all ${a.unlocked ? 'bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20' : 'bg-white/[0.02] opacity-50'}`}>
                  <div className="text-2xl mb-1">{a.unlocked ? '🏆' : '🔒'}</div>
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">{a.desc}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
