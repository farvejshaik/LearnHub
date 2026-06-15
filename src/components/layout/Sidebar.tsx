import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, FileText, CheckCircle2, Folder, FolderOpen } from 'lucide-react';
import { useAppStore } from '@/store';
import { getCategories } from '@/lib/docs';
import { cn } from '@/lib/utils';

function SidebarItem({ path, title }: { path: string; title: string }) {
  const location = useLocation();
  const isActive = location.pathname === path;
  const isComplete = useAppStore(s => s.completedChapters.includes(path));

  return (
    <Link to={path} className={cn(
      "flex items-center gap-2 py-1.5 px-2 rounded-lg text-[13px] transition-all duration-200 group",
      isActive ? "bg-primary/15 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
    )}>
      {isComplete
        ? <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
        : <FileText className="h-3.5 w-3.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />}
      <span className="truncate">{title}</span>
    </Link>
  );
}

function FolderSection({ folder }: { folder: { name: string; title: string; files: any[] } }) {
  if (folder.name === '_root') {
    return (
      <div className="mb-1 space-y-0.5">
        {folder.files.map((f: any) => <SidebarItem key={f.path} path={f.path} title={f.title} />)}
      </div>
    );
  }

  const [open, setOpen] = useState(true);
  const location = useLocation();
  const hasActive = folder.files.some((f: any) => location.pathname === f.path);

  return (
    <div className="mb-0.5">
      <button onClick={() => setOpen(!open)} className={cn(
        "flex items-center gap-2 w-full py-1.5 px-2 rounded-lg text-[13px] font-medium transition-colors",
        hasActive ? "text-primary" : "text-foreground/80 hover:text-foreground hover:bg-white/5"
      )}>
        {open ? <FolderOpen className="h-3.5 w-3.5 shrink-0" /> : <Folder className="h-3.5 w-3.5 shrink-0 opacity-40" />}
        <span className="flex-1 text-left truncate">{folder.title}</span>
        <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.15 }}>
          <ChevronRight className="h-3 w-3 opacity-30" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="ml-2 mt-0.5 space-y-0.5">
              {folder.files.map((f: any) => <SidebarItem key={f.path} path={f.path} title={f.title} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen } = useAppStore();
  const location = useLocation();
  const categories = getCategories();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const currentCat = location.pathname.split('/')[2];
  const isExpanded = (id: string) => expanded[id] ?? id === currentCat;

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <motion.aside initial={{ x: -280, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          exit={{ x: -280, opacity: 0 }} transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="fixed left-0 top-16 bottom-0 z-40 w-[280px] glass-strong border-r border-white/5 overflow-hidden">
          <div className="h-full overflow-y-auto p-3 space-y-3">
            {categories.map(cat => (
              <div key={cat.id}>
                <button onClick={() => setExpanded(p => ({ ...p, [cat.id]: !isExpanded(cat.id) }))}
                  className={cn(
                    "flex items-center gap-2 w-full py-2 px-2 rounded-lg text-sm font-semibold transition-colors",
                    cat.id === currentCat ? "text-primary" : "text-foreground hover:bg-white/5"
                  )}>
                  <span className="text-lg">{cat.icon}</span>
                  <span className="flex-1 text-left">{cat.name}</span>
                  <motion.div animate={{ rotate: isExpanded(cat.id) ? 90 : 0 }} transition={{ duration: 0.15 }}>
                    <ChevronRight className="h-4 w-4 opacity-30" />
                  </motion.div>
                </button>
                <AnimatePresence initial={false}>
                  {isExpanded(cat.id) && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden ml-2 mt-0.5">
                      {cat.folders.map((folder: any) => <FolderSection key={folder.name} folder={folder} />)}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
