import { CircleGauge, Clock3 } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { quotaHint } from '../../catalog'

export default function QuotaMeter({ used, elapsed }: { used: number; elapsed: number }) {
  const reduced = useReducedMotion()
  const fast = used > elapsed
  const Icon = fast ? CircleGauge : Clock3
  return (
    <div
      className="flex min-w-0 flex-col gap-1.5 text-xs tabular-nums"
      role="meter"
      aria-label="本周额度已用"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={used}
      aria-valuetext={quotaHint(used, elapsed)}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-muted-foreground">周额度</span>
        <span
          className={
            'flex items-center gap-1 font-medium ' +
            (fast ? 'text-[color:var(--yi-warning)]' : 'text-[color:var(--yi-success)]')
          }
        >
          <Icon aria-hidden="true" className="size-3.5" />
          {used}%
        </span>
      </div>
      <div className="relative h-1.5 rounded-full bg-foreground/10">
        <motion.div
          initial={false}
          animate={{ scaleX: used / 100 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          className={
            'h-full origin-left rounded-full ' + (fast ? 'bg-[var(--yi-warning)]' : 'bg-[var(--yi-success)]')
          }
        />
        <span
          className="absolute -top-0.5 h-2.5 w-0.5 rounded-full bg-foreground/70 ring-1 ring-card"
          style={{ left: elapsed + '%' }}
        />
      </div>
    </div>
  )
}
