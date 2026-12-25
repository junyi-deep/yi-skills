'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
export default function TaskTreePattern() {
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
      data-component="task-tree"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>任务树</h2>
      </CardTitle>
      <details open>
        <summary>交互审查</summary>
        <details open>
          <summary>导航组件</summary>
          <div className="stack">
            <label>
              <input type="checkbox" defaultChecked /> 确认可访问名称
            </label>
            <label>
              <input type="checkbox" /> 验证窄屏菜单
            </label>
          </div>
        </details>
      </details>
    </motion.section>
  )
}
