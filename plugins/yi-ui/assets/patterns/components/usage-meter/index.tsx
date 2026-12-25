'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function UsageMeterPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="usage-meter"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>上下文用量</h2>
      </CardTitle>
      <details>
        <summary>已用 32K / 128K</summary>
        <p>对话 16K，工具输出 16K。剩余 96K。</p>
      </details>
      <div
        className="track"
        role="meter"
        aria-label="已使用的上下文"
        aria-valuemax={128}
        aria-valuenow={32}
      >
        <div style={{ width: '25%' }} />
      </div>
    </motion.section>
  )
}
