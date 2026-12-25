'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
const wide = typeof window === 'undefined' || !window.matchMedia('(max-width:789px)').matches
export default function TaskTreePattern() {
  const reduce = useReducedMotion()
  // 折叠时内容会卸载，勾选状态由任务树持有。
  const [named, setNamed] = useState(true)
  const [compact, setCompact] = useState(false)
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="task-tree"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>任务树</h2>
      </CardTitle>
      <Collapsible defaultOpen={wide}>
        <CollapsibleTrigger className="yi-fold" data-tip="展开或收起交互审查">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="m6 4 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          交互审查
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-5 pb-1">
          <Collapsible defaultOpen>
            <CollapsibleTrigger className="yi-fold" data-tip="展开或收起导航组件">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                <path
                  d="m6 4 4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              导航组件
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-5 pb-1">
              <Label className="flex min-h-8 cursor-pointer items-center gap-2">
                <Checkbox
                  checked={named}
                  onCheckedChange={setNamed}
                  aria-label="确认可访问名称"
                  data-tip="切换确认可访问名称"
                />
                确认可访问名称
              </Label>
              <Label className="flex min-h-8 cursor-pointer items-center gap-2">
                <Checkbox
                  checked={compact}
                  onCheckedChange={setCompact}
                  aria-label="验证窄屏菜单"
                  data-tip="切换验证窄屏菜单"
                />
                验证窄屏菜单
              </Label>
            </CollapsibleContent>
          </Collapsible>
        </CollapsibleContent>
      </Collapsible>
    </motion.section>
  )
}
