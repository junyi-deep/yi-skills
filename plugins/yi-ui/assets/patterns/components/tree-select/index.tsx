'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'

export default function TreeSelectPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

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
      <RadioGroup defaultValue="前端" aria-label="选择工作空间">
        <Collapsible defaultOpen>
          <CollapsibleTrigger className="yi-fold" data-tip="展开或收起工作空间">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="m6 4 4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            工作空间
          </CollapsibleTrigger>
          <CollapsibleContent className="pl-5 pb-1">
            <Collapsible defaultOpen>
              <CollapsibleTrigger className="yi-fold" data-tip="展开或收起工程组">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                  <path
                    d="m6 4 4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                工程组
              </CollapsibleTrigger>
              <CollapsibleContent className="pl-5 pb-1">
                <Label className="flex min-h-8 cursor-pointer items-center gap-2">
                  <RadioGroupItem value="前端" aria-label="前端" data-tip="切换到前端" />
                  前端
                </Label>
                <Label className="flex min-h-8 cursor-pointer items-center gap-2">
                  <RadioGroupItem value="后端" aria-label="后端" data-tip="切换到后端" />
                  后端
                </Label>
              </CollapsibleContent>
            </Collapsible>
            <Label className="flex min-h-8 cursor-pointer items-center gap-2">
              <RadioGroupItem value="设计组" aria-label="设计组" data-tip="切换到设计组" />
              设计组
            </Label>
          </CollapsibleContent>
        </Collapsible>
      </RadioGroup>
    </motion.section>
  )
}
