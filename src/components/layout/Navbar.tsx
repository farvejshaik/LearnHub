import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, X, BookOpen, Map, BarChart3, Bookmark, Sun, Moon, Home, Zap } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Dashboard', path: '/dashboard', icon: BarChart3 },
  { label: 'Roadmaps', path: '/roadmaps', icon: Map },
  { label: 'Docs', path: '/docs/python-backend', icon: BookOpen },
  { label: 'Resources', path: '/resources', icon: Zap },
  { label: 'Bookmarks', path: '/bookmarks', icon: Bookmark },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
];

export function Navbar() {
  const location = useLocation();
  const { setSearchOpen, sidebarOpen, toggleSidebar, theme, toggleTheme, profile } = useAppStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300",
      scrolled ? "glass-strong" : "bg-transparent"
    )}>
      <div className="flex items-center justify-between h-full px-4 lg:px-6 max-w-[1920px] mx-auto">
        <div className="flex items-center gap-4">
          <button onClick={toggleSidebar} className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors">
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/40 transition-shadow">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:inline">
              Learn<span className="gradient-text">Hub</span>
            </span>
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link key={item.path} to={item.path}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive ? "bg-white/10 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground glass rounded-lg hover:bg-white/[0.06] transition-all">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded bg-white/10 px-1.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </button>
          <button onClick={toggleTheme} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link to="/profile" className="p-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
              {profile.name.charAt(0)}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
