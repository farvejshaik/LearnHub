import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import type { ReactNode } from "react"

interface GlassCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: boolean
  gradient?: boolean
  padding?: string
  onClick?: () => void
}

export function GlassCard({ children, className, hover = true, glow = false, gradient = false, padding = "p-6", onClick }: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -2, scale: 1.01 } : undefined}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={cn(
        "glass-card rounded-xl",
        gradient && "gradient-border",
        glow && "animate-pulse-glow",
        padding,
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  icon: ReactNode
  trend?: string
  color?: string
}

export function StatCard({ label, value, icon, trend, color = "text-primary" }: StatCardProps) {
  return (
    <GlassCard className="relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-primary/5 to-transparent rounded-bl-full" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          {trend && <p className="text-xs text-success mt-1">{trend}</p>}
        </div>
        <div className={cn("p-3 rounded-xl bg-primary/10", color)}>
          {icon}
        </div>
      </div>
    </GlassCard>
  )
}
