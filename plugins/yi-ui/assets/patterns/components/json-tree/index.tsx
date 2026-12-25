'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
export default function JsonTreePattern() {
  const reduce = useReducedMotion()

  useEffect(() => {
    ensureTips()
  }, [])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="json-tree"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>JSON 查看器</h2>
      </CardTitle>
      <details open>
        <summary>任务对象</summary>
        <pre>"state": "ready"</pre>
        <details>
          <summary>steps [2]</summary>
          <pre>["读取", "核对"]</pre>
        </details>
      </details>
    </motion.section>
  )
}
