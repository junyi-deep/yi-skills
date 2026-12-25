'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function TreeSelectPattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="tree-select"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>树形选择</h2>
      </CardTitle>
      <details open>
        <summary>工作空间</summary>
        <details open>
          <summary>工程组</summary>
          <label>
            <input name="project" type="radio" defaultChecked />
            前端
          </label>
          <label>
            <input name="project" type="radio" />
            后端
          </label>
        </details>
        <label>
          <input name="project" type="radio" />
          设计组
        </label>
      </details>
    </motion.section>
  )
}
