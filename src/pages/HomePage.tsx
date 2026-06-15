import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, BookOpen, Map, BarChart3, Search, Zap, Code2, Brain, Star, ChevronRight, CheckCircle2, Sparkles } from 'lucide-react';
import { getCategories, getTotalDocs } from '@/lib/docs';
import { GlassCard } from '@/components/ui/glass-card';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

function AuroraBg() {
  return (
    <div className="aurora">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-float-delayed" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[150px]" />
    </div>
  );
}

function FloatingOrb({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
      transition={{ duration: 6, repeat: Infinity, delay, ease: "easeInOut" }}
      className={className}
    />
  );
}

export function HomePage() {
  const categories = getCategories();
  const totalDocs = getTotalDocs();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  const features = [
    { icon: BookOpen, title: 'Premium Docs', desc: 'Beautifully rendered markdown with syntax highlighting, dark mode, and copy buttons.', color: 'from-blue-500 to-cyan-500' },
    { icon: Map, title: 'Learning Roadmaps', desc: 'Visual, interactive roadmaps to guide your learning journey step by step.', color: 'from-purple-500 to-pink-500' },
    { icon: BarChart3, title: 'Progress Tracking', desc: 'Track completed chapters, bookmarks, streaks, and learning analytics.', color: 'from-orange-500 to-red-500' },
    { icon: Search, title: 'Instant Search', desc: 'Find any topic instantly with Cmd+K search across all documentation.', color: 'from-green-500 to-emerald-500' },
    { icon: Code2, title: 'Code Examples', desc: 'Premium code blocks with syntax highlighting and one-click copy.', color: 'from-indigo-500 to-violet-500' },
    { icon: Brain, title: 'DSA Mastery', desc: 'Complete data structures and algorithms course with problems and solutions.', color: 'from-pink-500 to-rose-500' },
  ];

  const testimonials = [
    { name: 'Sarah Chen', role: 'Software Engineer', text: 'The best learning platform I have used. The roadmaps are incredibly well structured.' },
    { name: 'Alex Rivera', role: 'Full Stack Developer', text: 'Finally a platform that makes learning backend development feel organized and achievable.' },
    { name: 'Jordan Kim', role: 'CS Student', text: 'The DSA section alone is worth it. Clean, comprehensive, and beautifully presented.' },
  ];

  return (
    <div className="relative min-h-screen">
      <AuroraBg />

      {/* Hero */}
      <motion.section ref={heroRef} style={{ opacity: heroOpacity, y: heroY }}
        className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <FloatingOrb className="absolute top-20 left-[15%] w-3 h-3 rounded-full bg-indigo-500/40" delay={0} />
        <FloatingOrb className="absolute top-40 right-[20%] w-2 h-2 rounded-full bg-purple-500/40" delay={1} />
        <FloatingOrb className="absolute bottom-40 left-[25%] w-4 h-4 rounded-full bg-blue-500/30" delay={2} />
        <FloatingOrb className="absolute top-60 right-[10%] w-2 h-2 rounded-full bg-pink-500/40" delay={0.5} />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }} className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-8 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>Trusted by 10,000+ developers worldwide</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            Master Backend
            <br />
            <span className="gradient-text">Development</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Structured roadmaps, premium documentation, and learning analytics —
            everything you need to become a world-class backend developer.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 text-base">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/roadmaps"
              className="inline-flex items-center gap-2 px-8 py-3.5 glass rounded-xl font-medium hover:bg-white/[0.06] transition-all text-base">
              View Roadmaps
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }}
            className="mt-16 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> {totalDocs}+ Chapters</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> 3 Roadmaps</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> 100% Free</div>
          </motion.div>
        </div>
      </motion.section>

      {/* Features */}
      <section className="relative py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6 text-sm text-muted-foreground">
              <Zap className="h-4 w-4 text-warning" /> Features
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold mb-4">Built for Developers</motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Every feature designed to accelerate your learning and make development education enjoyable.
            </motion.p>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <motion.div key={f.title} variants={fadeUp}>
                  <GlassCard className="h-full group relative overflow-hidden">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </GlassCard>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Roadmaps Preview */}
      <section className="relative py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6 text-sm text-muted-foreground">
              <Map className="h-4 w-4 text-primary" /> Roadmaps
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold mb-4">Structured Learning Paths</motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Follow expertly crafted roadmaps from fundamentals to advanced topics.
            </motion.p>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <motion.div key={cat.id} variants={fadeUp}>
                <Link to={cat.path}>
                  <GlassCard gradient className="h-full group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full" />
                    <span className="text-4xl mb-4 block">{cat.icon}</span>
                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{cat.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{cat.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{cat.totalFiles} chapters</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </GlassCard>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative py-32 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold mb-4">Loved by Developers</motion.h2>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp}>
                <GlassCard className="h-full">
                  <div className="flex gap-1 mb-3">{Array(5).fill(0).map((_, j) => <Star key={j} className="h-4 w-4 fill-warning text-warning" />)}</div>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">{t.name.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-32 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl sm:text-5xl font-bold mb-6">Start Your Journey Today</h2>
            <p className="text-muted-foreground text-lg mb-8">Join thousands of developers mastering backend development.</p>
            <Link to="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25 text-base">
              Open Dashboard <ArrowRight className="h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <BookOpen className="h-3 w-3 text-white" />
            </div>
            <span className="font-medium text-foreground">LearnHub</span>
          </div>
          <p>Built with React, TypeScript & Tailwind CSS</p>
        </div>
      </footer>
    </div>
  );
}
