'use client'
import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

export default function SegmentedPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])

  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="segmented"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>分段选择</h2>
      </CardTitle>
      <RadioGroup defaultValue="自动" className="segment" aria-label="回复方式">
        <Label className="segment-option">
          <RadioGroupItem value="自动" aria-label="自动" data-tip="切换到自动" />
          自动
        </Label>
        <Label className="segment-option">
          <RadioGroupItem value="快速" aria-label="快速" data-tip="切换到快速" />
          快速
        </Label>
        <Label className="segment-option">
          <RadioGroupItem value="深入" aria-label="深入" data-tip="切换到深入" />
          深入
        </Label>
      </RadioGroup>
    </motion.section>
  )
}
