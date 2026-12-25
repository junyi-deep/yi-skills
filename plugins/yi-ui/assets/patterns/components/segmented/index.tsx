'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function SegmentedPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="segmented"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>分段选择</h2>
      </CardTitle>
      <div className="segment" role="radiogroup" aria-label="回复方式">
        <label>
          <input type="radio" name="mode" defaultChecked /> 自动
        </label>
        <label>
          <input type="radio" name="mode" /> 快速
        </label>
        <label>
          <input type="radio" name="mode" /> 深入
        </label>
      </div>
    </motion.section>
  )
}
