'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

export default function ComparisonPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="comparison"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>指标对比</h2>
      </CardTitle>
      <div className="stack">
        <div>
          优化前　8 分钟
          <Progress className="mt-1" aria-label="优化前耗时 8 分钟" value={100} />
        </div>
        <div>
          优化后　3 分钟
          <Progress className="mt-1" aria-label="优化后耗时 3 分钟" value={37.5} />
        </div>
        <small>每次节省 5 分钟 · 示例数据</small>
      </div>
    </motion.section>
  )
}
