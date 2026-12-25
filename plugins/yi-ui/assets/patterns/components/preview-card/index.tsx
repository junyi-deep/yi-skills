'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function PreviewCardPattern() {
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
      data-component="preview-card"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>悬停预览</h2>
      </CardTitle>
      <Button popoverTarget="peek" type="button" variant="ghost">
        预览更新说明
      </Button>
      <div id="peek" popover="auto">
        本次更新支持搜索和键盘切换。
        <Button popoverTarget="peek" popoverTargetAction="hide" type="button" variant="ghost">
          收起
        </Button>
      </div>
    </motion.section>
  )
}
