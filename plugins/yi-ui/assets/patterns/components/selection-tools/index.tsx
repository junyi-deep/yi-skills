'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function SelectionToolsPattern() {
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
      data-component="selection-tools"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>浮动工具栏</h2>
      </CardTitle>
      <div className="stack">
        <label>
          <input type="checkbox" /> 需求分析
        </label>
        <label>
          <input type="checkbox" /> 方案验证
        </label>
        <div
          className="row"
          hidden
          style={{
            position: 'sticky',
            bottom: '4px',
            background: 'var(--yi-panel)',
            boxShadow: 'var(--yi-shadow-float)',
            padding: '8px',
          }}
        >
          <output />
          <Button type="button" variant="ghost">
            清除选择
          </Button>
        </div>
      </div>
    </motion.section>
  )
}
