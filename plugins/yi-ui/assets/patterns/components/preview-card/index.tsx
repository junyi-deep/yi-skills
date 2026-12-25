'use client'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { CardTitle } from '@/components/ui/card'
import { Popover, PopoverTrigger, PopoverContent, PopoverTitle } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'

export default function PreviewCardPattern() {
  const reduce = useReducedMotion()
  useEffect(ensureTips, [])
  const [open, setOpen] = useState(false)
  return (
    <motion.section
      className="min-w-0 text-card-foreground"
      data-component="preview-card"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>悬停预览</h2>
      </CardTitle>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" />} openOnHover delay={350} closeDelay={240}>
          预览更新说明
        </PopoverTrigger>
        <PopoverContent className="max-w-[calc(100vw-1.5rem)]">
          <PopoverTitle>更新说明</PopoverTitle>
          <p>本次更新支持搜索和键盘切换。</p>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            收起
          </Button>
        </PopoverContent>
      </Popover>
    </motion.section>
  )
}
