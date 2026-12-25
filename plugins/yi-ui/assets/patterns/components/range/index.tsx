'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'

export default function RangePattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])
  const [values, setValues] = useState([0.7])
  const field = useRef<HTMLDivElement>(null)
  const labelId = useId()
  useEffect(() => {
    // shadcn 将外层属性传给滑块组，键盘实际聚焦在 Base UI 滑块内部。
    field.current?.querySelector('[data-slot=slider-thumb] input')?.setAttribute('aria-labelledby', labelId)
  }, [labelId])
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="range"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>连续参数</h2>
      </CardTitle>
      <div ref={field} className="grid gap-3">
        <span id={labelId}>采样温度</span>
        <Slider
          aria-labelledby={labelId}
          min={0}
          max={2}
          step={0.1}
          value={values}
          onValueChange={(value) => setValues(Array.isArray(value) ? value : [value])}
        />
      </div>
      <output>{values[0].toFixed(1)}</output>
    </motion.section>
  )
}
