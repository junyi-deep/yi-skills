'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const cells = [2, 7, 1, 4, 9].map((count, i) => ({
  count,
  label: '星期' + '一二三四五'[i] + '提交 ' + count + ' 次',
}))
function tint(count: number) {
  return 'color-mix(in srgb, var(--yi-accent) ' + count * 4 + '%, var(--yi-panel))'
}
export default function HeatmapPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])
  const [info, setInfo] = useState('近 5 个工作日的提交数')
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="heatmap"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>活动热力图</h2>
      </CardTitle>
      <div className="grid grid-cols-5 gap-1.5">
        {cells.map(({ label, count }) => (
          <Button
            key={label}
            variant="outline"
            aria-label={label}
            data-tip={label}
            onClick={() => setInfo(label)}
            style={{ backgroundColor: tint(count) }}
          >
            {count}
          </Button>
        ))}
      </div>
      <output>{info}</output>
    </motion.section>
  )
}
