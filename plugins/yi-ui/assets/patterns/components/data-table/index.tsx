'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function DataTablePattern() {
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
      data-component="data-table"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>任务数据表</h2>
      </CardTitle>
      <table>
        <thead>
          <tr>
            <th>任务</th>
            <th scope="col" aria-sort="none">
              <Button type="button" variant="ghost">
                耗时
              </Button>
            </th>
          </tr>
        </thead>
        <tbody />
      </table>
      <div className="row">
        <Button type="button" variant="ghost">
          上一页
        </Button>
        <output />
        <Button type="button" variant="ghost">
          下一页
        </Button>
      </div>
    </motion.section>
  )
}
