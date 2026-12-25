import { Badge } from '@/components/ui/badge'
import { motion } from 'motion/react'
import type { Feedback } from '../../workspace'
import { curve } from '../../appearance'
const mark = { loading: 'loading', success: 'check', error: 'warning', stopped: 'stop', idle: '' }
export default function Status({ state, reduce }: { state: Feedback; reduce: boolean }) {
  return (
    <span role="status" aria-live="polite" className="min-w-0">
      {state.kind !== 'idle' && (
        <Badge
          variant="outline"
          className={
            'h-auto max-w-full gap-1 border-0 p-0 text-xs font-normal ' +
            (state.kind === 'error' ? 'text-destructive whitespace-normal' : 'text-muted-foreground')
          }
        >
          <motion.svg
            key={state.kind}
            aria-hidden
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ opacity: 1, scale: 1, rotate: !reduce && state.kind === 'loading' ? 360 : 0 }}
            transition={{
              ...curve(reduce),
              rotate: {
                repeat: !reduce && state.kind === 'loading' ? Infinity : 0,
                duration: reduce ? 0 : 1,
                ease: 'linear',
              },
            }}
          >
            <use href={'#yi-icon-' + mark[state.kind]} />
          </motion.svg>
          <span className={state.kind === 'error' ? '' : 'sr-only'}>{state.text}</span>
        </Badge>
      )}
    </span>
  )
}
