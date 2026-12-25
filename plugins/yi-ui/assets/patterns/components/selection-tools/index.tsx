'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'

export default function SelectionToolsPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  const [selected, setSelected] = useState<string[]>([])
  const root = useRef<HTMLDivElement>(null)
  function toggle(value: string, checked: boolean) {
    setSelected((prev) => (checked ? [...prev, value] : prev.filter((v) => v !== value)))
  }
  function clear() {
    setSelected([])
    root.current?.querySelector<HTMLElement>('[role=checkbox]')?.focus()
  }
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="selection-tools"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>浮动工具栏</h2>
      </CardTitle>
      <div
        className="stack"
        ref={root}
        onKeyDown={(e) => {
          if (e.key === 'Escape') clear()
        }}
      >
        <Label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
          <Checkbox
            aria-label="需求分析"
            data-tip="切换需求分析"
            checked={selected.includes('需求分析')}
            onCheckedChange={(checked) => toggle('需求分析', checked)}
          />
          需求分析
        </Label>
        <Label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
          <Checkbox
            aria-label="方案验证"
            data-tip="切换方案验证"
            checked={selected.includes('方案验证')}
            onCheckedChange={(checked) => toggle('方案验证', checked)}
          />
          方案验证
        </Label>
        {selected.length > 0 && (
          <motion.div
            className="row sticky bottom-1 rounded-lg border border-border bg-card p-2 shadow-md"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <output>已选 {selected.length} 项</output>
            <Button onClick={clear} variant="outline">
              清除选择
            </Button>
          </motion.div>
        )}
      </div>
    </motion.section>
  )
}
