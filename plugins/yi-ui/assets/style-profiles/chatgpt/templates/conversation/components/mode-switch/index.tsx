'use client'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { BriefcaseBusiness, MessageCircle } from 'lucide-react'
import { modes, type Mode } from '../../workspace'
import { curve } from '../../appearance'
export default function ModeSwitch({
  value,
  change,
  reduce,
}: {
  value: Mode
  change: (m: Mode) => void
  reduce: boolean
}) {
  if (value === 'code') return null
  return (
    <div
      role="group"
      aria-label="工作模式"
      className="relative inline-flex items-center rounded-full bg-muted p-0.5 ring-1 ring-border/60"
    >
      {(['chat', 'work'] as const).map((mode) => {
        const selected = mode === value,
          Icon = mode === 'chat' ? MessageCircle : BriefcaseBusiness
        return (
          <Button
            key={mode}
            type="button"
            variant="ghost"
            className={
              'relative h-[30px] min-w-16 gap-1.5 rounded-full border-0 px-3 text-[13px] font-medium ' +
              (selected
                ? 'bg-[var(--yi-accent-soft)] text-foreground hover:bg-[var(--yi-accent-soft)] dark:hover:bg-[var(--yi-accent-soft)]'
                : 'text-muted-foreground hover:bg-accent dark:hover:bg-accent')
            }
            data-mode={mode}
            aria-label={modes[mode].name}
            aria-pressed={selected}
            data-tip={mode === 'chat' ? '切换至对话' : '切换至工作'}
            tabIndex={selected ? 0 : -1}
            onKeyDown={(e) => {
              if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
              e.preventDefault()
              const target =
                e.key === 'ArrowRight' && mode === 'work'
                  ? 'code'
                  : e.key === 'Home' || e.key === 'ArrowLeft'
                    ? 'chat'
                    : 'work'
              change(target)
              queueMicrotask(() =>
                document
                  .querySelector<HTMLElement>(
                    target === 'code' ? '#application-menu' : '[data-mode=' + target + ']',
                  )
                  ?.focus(),
              )
            }}
            onClick={() => change(mode)}
          >
            {selected && (
              <motion.span
                layoutId={reduce ? undefined : 'yi-chat-mode'}
                transition={curve(reduce, 0.2)}
                className="absolute inset-0 rounded-full bg-card shadow-sm ring-1 ring-foreground/5"
              />
            )}
            <Icon className="relative size-3.5" aria-hidden />
            <span className="relative">{modes[mode].name}</span>
          </Button>
        )
      })}
    </div>
  )
}
