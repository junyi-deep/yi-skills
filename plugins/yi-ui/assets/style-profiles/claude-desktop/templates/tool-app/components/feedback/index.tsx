import { motion } from 'motion/react'
import type { Notice } from '../../desk'
export default function Feedback({
  id,
  value,
  reduced,
}: {
  id: string
  value: Notice | null
  reduced: boolean
}) {
  return (
    <div
      id={id}
      role="status"
      data-state={value?.state}
      className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground data-[state=error]:text-destructive"
    >
      {value && (
        <>
          <motion.svg
            key={value.state}
            aria-hidden="true"
            className="size-4 shrink-0 fill-none stroke-current"
            strokeWidth="1.75"
            viewBox="0 0 24 24"
            initial={reduced ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1, rotate: value.state === 'loading' && !reduced ? 360 : 0 }}
            transition={{
              duration: reduced ? 0 : 0.16,
              rotate: {
                duration: reduced ? 0 : 0.85,
                repeat: value.state === 'loading' && !reduced ? Infinity : 0,
                ease: 'linear',
              },
            }}
          >
            <use
              href={
                '#yi-icon-' +
                {
                  loading: 'loading',
                  error: 'warning',
                  changed: 'sliders',
                  stop: 'stop',
                  check: 'check',
                }[value.state]
              }
            />
          </motion.svg>
          <span className={value.state === 'error' ? '' : 'sr-only [clip-path:inset(50%)]'}>
            {value.text}
          </span>
        </>
      )}
    </div>
  )
}
