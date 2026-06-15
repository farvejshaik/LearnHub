import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ChevronRight, Clock, Bookmark, BookmarkCheck, CheckCircle2, Printer, ArrowLeft, ArrowRight, Share2, Copy, Check, BookOpen } from 'lucide-react';
import { useAppStore } from '@/store';
import { useMarkdown, useReadingProgress, useScrollSpy } from '@/hooks';
import { findFileByPath, getAdjacentFiles, hasMarkdown } from '@/lib/docs';
import { cn } from '@/lib/utils';

/* ─── Copy button for code blocks ─────────────────────── */
function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy}
      className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white/60 hover:text-white text-xs font-mono transition-all opacity-0 group-hover:opacity-100">
      {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
    </button>
  );
}

/* ─── Helpers ────────────────────────────────────────── */
function textOf(children: any): string {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(textOf).join('');
  if (children?.props?.children) return textOf(children.props.children);
  return '';
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/* ─── Custom components for react-markdown ─────────────── */
function MarkdownComponents() {
  return {
    code({ className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || '');
      const codeString = String(children).replace(/\n$/, '');
      const isInline = !match && !codeString.includes('\n');

      if (isInline) {
        return (
          <code className="px-1.5 py-0.5 rounded-md bg-white/10 text-indigo-300 text-[0.875em] font-mono" {...props}>
            {children}
          </code>
        );
      }

      return (
        <div className="relative group my-5">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#1a1b26] border border-white/[0.06] border-b-0 rounded-t-xl">
            <span className="text-xs font-mono text-white/30">{match?.[1] || 'code'}</span>
          </div>
          <div className="relative">
            <SyntaxHighlighter
              style={oneDark}
              language={match?.[1] || 'text'}
              PreTag="div"
              showLineNumbers={false}
              customStyle={{
                margin: 0,
                borderRadius: '0 0 0.75rem 0.75rem',
                border: '1px solid rgba(255,255,255,0.06)',
                borderTop: 'none',
                padding: '1.25rem',
                fontSize: '0.875rem',
                lineHeight: '1.7',
                background: '#0d0e14',
              }}
              codeTagProps={{
                style: { background: 'transparent', padding: 0 }
              }}
              wrapLongLines
            >
              {codeString}
            </SyntaxHighlighter>
            <CopyButton code={codeString} />
          </div>
        </div>
      );
    },

    h1({ children }: any) {
      const id = slugify(textOf(children));
      return <h1 id={id} className="text-3xl font-bold mt-10 mb-4 text-foreground scroll-mt-20 leading-tight">{children}</h1>;
    },
    h2({ children }: any) {
      const id = slugify(textOf(children));
      return <h2 id={id} className="text-2xl font-semibold mt-10 mb-4 pb-2 border-b border-white/5 text-foreground scroll-mt-20">{children}</h2>;
    },
    h3({ children }: any) {
      const id = slugify(textOf(children));
      return <h3 id={id} className="text-xl font-semibold mt-8 mb-3 text-foreground scroll-mt-20">{children}</h3>;
    },
    h4({ children }: any) {
      const id = slugify(textOf(children));
      return <h4 id={id} className="text-lg font-semibold mt-6 mb-2 text-foreground scroll-mt-20">{children}</h4>;
    },

    p({ children }: any) {
      return <p className="my-3 text-muted-foreground leading-relaxed">{children}</p>;
    },

    a({ href, children }: any) {
      return (
        <a href={href}
          className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 decoration-indigo-400/30 hover:decoration-indigo-300/50 transition-colors"
          target={href?.startsWith('http') ? '_blank' : undefined}
          rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}>
          {children}
        </a>
      );
    },

    ul({ children }: any) {
      return <ul className="my-3 ml-1 space-y-1.5 list-disc list-outside text-muted-foreground marker:text-white/20">{children}</ul>;
    },
    ol({ children }: any) {
      return <ol className="my-3 ml-1 space-y-1.5 list-decimal list-outside text-muted-foreground marker:text-white/20">{children}</ol>;
    },
    li({ children }: any) {
      return <li className="pl-1 leading-relaxed [&>p]:inline [&>p]:my-0">{children}</li>;
    },

    blockquote({ children }: any) {
      return (
        <blockquote className="border-l-[3px] border-indigo-500/40 pl-5 my-5 py-1 bg-indigo-500/[0.03] rounded-r-lg text-muted-foreground italic">
          {children}
        </blockquote>
      );
    },

    hr() {
      return <hr className="my-10 border-white/5" />;
    },

    table({ children }: any) {
      return (
        <div className="overflow-x-auto my-5 rounded-xl border border-white/5">
          <table className="min-w-full border-collapse">{children}</table>
        </div>
      );
    },
    thead({ children }: any) {
      return <thead className="bg-white/[0.02]">{children}</thead>;
    },
    th({ children }: any) {
      return <th className="px-4 py-3 text-left text-sm font-semibold text-foreground border-b border-white/5">{children}</th>;
    },
    td({ children }: any) {
      return <td className="px-4 py-3 text-sm text-muted-foreground border-b border-white/5 last:border-0">{children}</td>;
    },

    img({ src, alt }: any) {
      return <img src={src} alt={alt} className="rounded-xl border border-white/5 my-5 max-w-full" loading="lazy" />;
    },

    strong({ children }: any) {
      return <strong className="font-semibold text-foreground">{children}</strong>;
    },
    em({ children }: any) {
      return <em className="italic text-muted-foreground/80">{children}</em>;
    },
  };
}

/* ─── Table of Contents ───────────────────────────────── */
function TableOfContents({ content }: { content: string }) {
  const headings = useMemo(() => {
    const h: { id: string; title: string; level: number }[] = [];
    content.split('\n').forEach(line => {
      const m = line.match(/^(#{1,4})\s+(.+)/);
      if (m) {
        const title = m[2].replace(/[*_`]/g, '');
        const id = slugify(title);
        h.push({ id, title, level: m[1].length });
      }
    });
    return h;
  }, [content]);

  const ids = useMemo(() => headings.map(h => h.id), [headings]);
  const activeId = useScrollSpy(ids);

  if (!headings.length) return null;

  return (
    <aside className="hidden xl:block w-60 shrink-0">
      <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto py-2 pr-2">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-4 pl-4">
          On this page
        </p>
        <nav className="relative">
          {/* Vertical track line */}
          <div className="absolute left-[7px] top-1 bottom-1 w-px bg-white/[0.06]" />

          <ul className="space-y-1">
            {headings.map(h => {
              const isActive = activeId === h.id;
              const indent = h.level - 1;
              return (
                <li key={h.id}>
                  <a href={`#${h.id}`}
                    className={cn(
                      "relative flex items-center gap-3 py-[5px] text-[13px] leading-snug rounded-r-md transition-all duration-200",
                      indent > 0 && "pl-4",
                      indent === 0 && "pl-4",
                      isActive
                        ? "text-foreground font-medium bg-white/[0.04]"
                        : "text-muted-foreground/70 hover:text-foreground hover:bg-white/[0.02]"
                    )}>
                    {/* Active dot */}
                    <span className={cn(
                      "absolute left-[-1px] top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full border-2 transition-all duration-300 z-10",
                      isActive
                        ? "bg-primary border-primary scale-100"
                        : "bg-background border-white/10 scale-75"
                    )} />
                    <span className={cn(
                      "truncate transition-colors duration-200",
                      isActive && "text-foreground"
                    )}>
                      {h.title}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

/* ─── Main Document Page ──────────────────────────────── */
export function DocumentationPage() {
  const { '*': routePath } = useParams<{ '*': string }>();
  const fullPath = routePath ? `/docs/${routePath}` : '';
  const file = findFileByPath(fullPath);
  const exists = hasMarkdown(fullPath);
  const { content, loading } = useMarkdown(fullPath);
  const progress = useReadingProgress();
  const { prev, next } = file ? getAdjacentFiles(fullPath) : { prev: undefined, next: undefined };
  const { toggleBookmark, isBookmarked, markChapterComplete, isChapterComplete, addToHistory } = useAppStore();

  const bookmarked = isBookmarked(fullPath);
  const completed = isChapterComplete(fullPath);
  const readTime = content ? Math.max(1, Math.ceil(content.split(/\s+/).length / 200)) : 0;

  const components = useMemo(() => MarkdownComponents(), []);

  useEffect(() => {
    if (file) {
      addToHistory({ path: fullPath, title: file.title, category: file.category, readAt: new Date().toISOString() });
      window.scrollTo(0, 0);
    }
  }, [fullPath, file, addToHistory]);

  if (!routePath) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4">
          <BookOpen className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Select a topic</h1>
        <p className="text-muted-foreground max-w-md">Choose a documentation page from the sidebar to start reading.</p>
      </div>
    </div>
  );

  if (!exists || !file) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">Page Not Found</h1>
        <p className="text-muted-foreground text-sm font-mono bg-white/5 px-3 py-1.5 rounded-lg inline-block">{fullPath}</p>
        <div><Link to="/docs/dsa-python/00-Getting-Started/README" className="text-sm text-indigo-400 hover:underline">Browse DSA docs →</Link></div>
      </div>
    </div>
  );

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );

  const crumbs = fullPath.replace(/^\//, '').split('/');

  return (
    <div className="max-w-5xl mx-auto">
      {/* Reading progress */}
      <div className="fixed top-16 left-0 right-0 h-0.5 bg-white/5 z-30">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 opacity-30" />}
            <span className={i === crumbs.length - 1 ? "text-foreground font-medium" : ""}>
              {c.replace(/^\d+-/, '').split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </span>
          </span>
        ))}
      </nav>

      {/* Meta + Actions */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5">
            <Clock className="h-3.5 w-3.5" /> {readTime} min read
          </span>
          {completed && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Completed
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => toggleBookmark({ path: fullPath, title: file!.title, category: file!.category, addedAt: new Date().toISOString() })}
            className={cn("p-2 rounded-lg transition-all", bookmarked ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-white/5")}>
            {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
          <button onClick={() => markChapterComplete(fullPath)}
            className={cn("p-2 rounded-lg transition-all", completed ? "text-success bg-success/10" : "text-muted-foreground hover:bg-white/5")}>
            <CheckCircle2 className="h-4 w-4" />
          </button>
          <button onClick={() => navigator.clipboard?.writeText(window.location.href)}
            className="p-2 rounded-lg text-muted-foreground hover:bg-white/5 transition-all" title="Share link">
            <Share2 className="h-4 w-4" />
          </button>
          <button onClick={() => window.print()}
            className="p-2 rounded-lg text-muted-foreground hover:bg-white/5 transition-all" title="Print">
            <Printer className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content + TOC */}
      <div className="flex gap-12">
        <article className="flex-1 min-w-0 max-w-3xl">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {content}
          </ReactMarkdown>
        </article>
        <TableOfContents content={content} />
      </div>

      {/* Prev / Next */}
      <div className="border-t border-white/5 mt-16 pt-8 flex items-center justify-between gap-4">
        {prev ? (
          <Link to={prev.path} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors group flex-1">
            <ArrowLeft className="h-4 w-4 shrink-0 group-hover:-translate-x-1 transition-transform" />
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground mb-0.5">Previous</div>
              <div className="font-medium truncate">{prev.title}</div>
            </div>
          </Link>
        ) : <div className="flex-1" />}
        {next ? (
          <Link to={next.path} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors group text-right flex-1 justify-end">
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground mb-0.5">Next</div>
              <div className="font-medium truncate">{next.title}</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>
        ) : <div className="flex-1" />}
      </div>
    </div>
  );
}
