'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function MultiSelectPattern() {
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
      data-component="multi-select"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>多选筛选</h2>
      </CardTitle>
      <div className="stack">
        <label>
          <input type="checkbox" value="进行中" /> 进行中
        </label>
        <label>
          <input type="checkbox" value="待复核" /> 待复核
        </label>
        <Button type="button" variant="ghost">
          清除筛选
        </Button>
      </div>
      <output>全部状态</output>
    </motion.section>
  )
}
