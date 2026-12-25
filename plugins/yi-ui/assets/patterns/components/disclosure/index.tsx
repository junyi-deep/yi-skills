'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'

export default function DisclosurePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="disclosure"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>折叠说明</h2>
      </CardTitle>
      <Collapsible>
        <CollapsibleTrigger className="yi-fold" data-tip="展开或收起支持离线运行吗？">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          支持离线运行吗？
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-5 pb-1">
          <p>在浏览器中打开已生成的单文件预览即可。</p>
        </CollapsibleContent>
      </Collapsible>
    </motion.section>
  )
}
