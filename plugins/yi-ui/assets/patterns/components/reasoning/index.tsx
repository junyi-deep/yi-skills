'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'

export default function ReasoningPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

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
      <Collapsible>
        <CollapsibleTrigger className="yi-fold" data-tip="展开或收起已核对 3 份材料">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          已核对 3 份材料
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-5 pb-1">
          <ol className="list-decimal pl-4">
            <li>读取项目要求</li>
            <li>核对版本差异</li>
            <li>生成变更摘要</li>
          </ol>
        </CollapsibleContent>
      </Collapsible>
    </motion.section>
  )
}
