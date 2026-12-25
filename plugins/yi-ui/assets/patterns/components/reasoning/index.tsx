'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function ReasoningPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="reasoning"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>推理摘要</h2>
      </CardTitle>
      <details>
        <summary>已核对 3 份材料</summary>
        <ol>
          <li>读取项目要求</li>
          <li>核对版本差异</li>
          <li>生成变更摘要</li>
        </ol>
      </details>
    </motion.section>
  )
}
