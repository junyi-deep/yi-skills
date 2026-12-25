'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Label } from '@/components/ui/label'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
export default function NumberFieldPattern() {
  const reduce = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    ensureTips()
    return mount(root.current)
  }, [])
  return (
    <motion.section
      ref={root}
      className="min-w-0 text-card-foreground"
      data-component="number-field"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>数值微调</h2>
      </CardTitle>
      <div className="row">
        <Label
          htmlFor="limit"
          data-tip="横向拖动调值，按住 Shift 加速"
          style={{ cursor: 'ew-resize', touchAction: 'pan-y', userSelect: 'none' }}
        >
          最大轮数
        </Label>
        <Input
          id="limit"
          type="text"
          role="spinbutton"
          aria-label="最大轮数"
          aria-valuenow={24}
          aria-valuemin={1}
          aria-valuemax={120}
          inputMode="numeric"
          defaultValue="24"
          data-tip="按上下键调值，或横向拖动标签"
        />
        <Button type="button" variant="ghost">
          恢复默认
        </Button>
      </div>
    </motion.section>
  )
}
