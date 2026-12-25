'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function ToolTimelinePattern() {
  const reduce = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    ensureTips()
    return mount(root.current)
  }, [])
  return (
    <motion.section
      ref={root}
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
          <details>
            <summary>验证导航</summary>桌面和触屏验证均通过。
          </details>
        </li>
        <li>
          <svg className="icon" aria-hidden="true">
            <use href="#warning" />
          </svg>{' '}
          <span role="status">截图超时</span>{' '}
          <Button aria-label="重新截图" data-tip="只重试失败的截图" type="button" variant="ghost">
            <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 4v6h6M4 10a8 8 0 1 1 1 7" />
            </svg>
          </Button>
        </li>
      </ol>
    </motion.section>
  )
}
