'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function EventLogPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="event-log"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>事件时间线</h2>
      </CardTitle>
      <details>
        <summary>09:20　完成导入</summary>导入 12 条对话。
      </details>
      <details>
        <summary>09:24　待复核</summary>两条记录缺少来源。
      </details>
    </motion.section>
  )
}
