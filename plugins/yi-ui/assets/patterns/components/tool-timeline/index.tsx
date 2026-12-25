'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'

const labels = ['截图超时', '正在截图', '截图完成']
const icons = ['#yi-icon-warning', '#yi-icon-loading', '#yi-icon-check']
export default function ToolTimelinePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [state, setState] = useState(0)
  const status = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  function retry(button: HTMLElement) {
    if (state !== 0) return
    setState(1)
    timer.current = window.setTimeout(() => {
      if (button === document.activeElement) status.current?.focus()
      setState(2)
    }, 700)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="tool-timeline"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>工具调用时间线</h2>
      </CardTitle>
      <ol>
        <li>读取组件　已完成</li>
        <li>
          <Collapsible>
            <CollapsibleTrigger className="yi-fold" data-tip="展开或收起验证导航">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                <path
                  d="m6 4 4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              验证导航
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-5 pb-1">桌面和触屏验证均通过。</CollapsibleContent>
          </Collapsible>
        </li>
        <li className="flex items-center gap-2">
          <svg className={state === 1 ? 'icon pending' : 'icon'} aria-hidden="true">
            <use href={icons[state]} />
          </svg>
          <span role="status" ref={status} tabIndex={-1}>
            {labels[state]}
          </span>
          {state !== 2 && (
            <Button
              aria-disabled={state === 1}
              aria-label="重新截图"
              data-tip="只重试失败的截图"
              variant="ghost"
              size="icon"
              onClick={(e) => retry(e.currentTarget)}
            >
              <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 4v6h6M4 10a8 8 0 1 1 1 7" />
              </svg>
            </Button>
          )}
        </li>
      </ol>
    </motion.section>
  )
}
