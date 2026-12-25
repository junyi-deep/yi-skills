'use client'
import { useState, useRef, useEffect } from 'react'
import { Maximize2, Settings, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { curve, iconButton, railItem } from '../../appearance'
import { periods } from './periods'
export default function Usage({ reduce }: { reduce: boolean }) {
  const [used, setUsed] = useState<unknown[]>([36, 68])
  const holder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = holder.current
    const update = (event: Event) => {
      if (event instanceof CustomEvent && Array.isArray(event.detail)) setUsed([...event.detail])
    }
    el?.addEventListener('usagechange', update)
    return () => el?.removeEventListener('usagechange', update)
  }, [])
  const data = periods(used)
  return (
    <div ref={holder} data-usage="">
      <Popover>
        <PopoverTrigger
          className={'usage-button relative ' + iconButton}
          aria-label={'演示用量，' + data.map((x) => x.period + x.caption).join('，')}
          data-tip="查看用量与重置时间"
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            aria-hidden
            className="size-[21px] -rotate-90"
          >
            {data.map(({ period, radius }) => (
              <circle key={period} opacity=".13" r={radius} cx="16" cy="16" />
            ))}
            {data.map(({ period, radius, value }) => (
              <motion.circle
                key={period}
                cx="16"
                cy="16"
                r={radius}
                pathLength={1}
                strokeLinecap="round"
                className={(value ?? 0) >= 90 ? 'text-destructive' : ''}
                initial={false}
                animate={{ pathLength: (value ?? 0) / 100 }}
                transition={curve(reduce, 0.26)}
              />
            ))}
          </svg>
          {data.some((x) => x.value === 100) && (
            <TriangleAlert
              aria-hidden
              className="usage-alert absolute right-0 bottom-0 size-3.5 bg-card text-destructive"
            />
          )}
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-64 max-w-[calc(100vw-20px)] rounded-2xl border-border p-2 shadow-[var(--yi-shadow-float)]"
        >
          <motion.section
            aria-label="用量摘要"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={curve(reduce)}
          >
            <h2 className="flex justify-between px-2 py-1 text-[13px] font-semibold">
              用量摘要<small className="font-normal text-muted-foreground">演示数据</small>
            </h2>
            {data.map(({ period, value, caption, reset }) => (
              <div key={period} className="space-y-1.5 px-2 py-2">
                <div className="flex justify-between text-[13px]">
                  <span>{period}</span>
                  <span className="tabular-nums">{caption}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-accent">
                  <motion.div
                    className={
                      'h-full origin-left rounded-full ' +
                      ((value ?? 0) >= 90 ? 'bg-destructive' : 'bg-primary')
                    }
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: (value ?? 0) / 100 }}
                    transition={curve(reduce, 0.3)}
                  />
                </div>
                <div className="text-xs text-muted-foreground">{reset}</div>
              </div>
            ))}
            <Separator className="my-2" />
            <a className={railItem} data-tip="专注输入" href="../focus/">
              <Maximize2 className="size-4" aria-hidden />
              专注输入
            </a>
            <a className={railItem} data-tip="工作台设置" href="../settings/">
              <Settings className="size-4" aria-hidden />
              工作台设置
            </a>
          </motion.section>
        </PopoverContent>
      </Popover>
    </div>
  )
}
