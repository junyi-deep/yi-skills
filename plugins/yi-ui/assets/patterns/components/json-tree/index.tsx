'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'

export default function JsonTreePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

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
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="yi-fold" data-tip="展开或收起任务对象">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          任务对象
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-5 pb-1">
          <pre>"state": "ready"</pre>
          <Collapsible>
            <CollapsibleTrigger className="yi-fold" data-tip="展开或收起steps [2]">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                <path
                  d="m6 4 4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              steps [2]
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-5 pb-1">
              <pre>["读取", "核对"]</pre>
            </CollapsibleContent>
          </Collapsible>
        </CollapsibleContent>
      </Collapsible>
    </motion.section>
  )
}
