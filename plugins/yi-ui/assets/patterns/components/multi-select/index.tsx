'use client'
import { useEffect, useState, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'

export default function MultiSelectPattern() {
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
      data-component="multi-select"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>多选筛选</h2>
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
            aria-label="进行中"
            data-tip="切换进行中"
            checked={selected.includes('进行中')}
            onCheckedChange={(checked) => toggle('进行中', checked)}
          />
          进行中
        </Label>
        <Label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
          <Checkbox
            aria-label="待复核"
            data-tip="切换待复核"
            checked={selected.includes('待复核')}
            onCheckedChange={(checked) => toggle('待复核', checked)}
          />
          待复核
        </Label>
        <Button variant="outline" onClick={clear}>
          清除筛选
        </Button>
        <output>{selected.join('、') || '全部状态'}</output>
      </div>
    </motion.section>
  )
}
