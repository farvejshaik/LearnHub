import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store';
import { GlassCard } from '@/components/ui/glass-card';

export function BookmarksPage() {
  const { bookmarks, toggleBookmark } = useAppStore();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Bookmarks</h1>
        <p className="text-muted-foreground">{bookmarks.length} saved items</p>
      </motion.div>

      {bookmarks.length > 0 ? (
        <div className="space-y-2">
          {bookmarks.map((b, i) => (
            <motion.div key={b.path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <GlassCard padding="p-4" className="flex items-center gap-4">
                <Bookmark className="h-5 w-5 text-warning shrink-0" />
                <Link to={b.path} className="flex-1 min-w-0 group">
                  <div className="text-sm font-medium group-hover:text-primary transition-colors truncate">{b.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{b.path}</div>
                </Link>
                <span className="text-xs text-muted-foreground shrink-0">{new Date(b.addedAt).toLocaleDateString()}</span>
                <button onClick={() => toggleBookmark(b)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      ) : (
        <GlassCard className="text-center py-16">
          <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-30" />
          <h3 className="text-lg font-semibold mb-2">No bookmarks yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Save chapters to revisit them later.</p>
          <Link to="/docs/python-backend" className="text-sm text-primary hover:underline">Browse docs →</Link>
        </GlassCard>
      )}
    </div>
  );
}
