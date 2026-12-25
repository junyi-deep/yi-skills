'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function ComparisonPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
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
        <label>
          优化前　8 分钟{' '}
          <meter max="8" value="8">
            8
          </meter>
        </label>
        <label>
          优化后　3 分钟{' '}
          <meter max="8" value="3">
            3
          </meter>
        </label>
        <small>每次节省 5 分钟 · 示例数据</small>
      </div>
    </motion.section>
  )
}
