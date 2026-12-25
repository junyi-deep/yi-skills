'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function SortablePattern() {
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
      data-component="sortable"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>拖动排序</h2>
      </CardTitle>
      <div className="stack">
        <div draggable="true" className="row">
          背景
          <Button type="button" variant="ghost">
            移至末尾
          </Button>
        </div>
        <div draggable="true" className="row">
          证据
          <Button type="button" variant="ghost">
            移至末尾
          </Button>
        </div>
        <div draggable="true" className="row">
          结论
          <Button type="button" variant="ghost">
            移至末尾
          </Button>
        </div>
      </div>
      <output />
    </motion.section>
  )
}
