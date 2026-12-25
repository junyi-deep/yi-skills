'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function TrendPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="trend"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>迷你趋势图</h2>
      </CardTitle>
      <p>最近 7 天完成任务数</p>
      <svg
        role="img"
        aria-label="每日完成数依次为 3、5、4、7、6、7、9"
        viewBox="0 0 320 98"
        width="100%"
      >
        <path
          d="M8 68 58 48 108 58 158 28 208 38 258 28 308 8"
          stroke="var(--yi-accent)"
          strokeWidth="3"
          fill="none"
        />
        <circle cx="308" cy="8" r="5" fill="var(--yi-accent)" />
      </svg>
      <small>首日 3 项，末日 9 项</small>
    </motion.section>
  )
}
