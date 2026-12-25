'use client'
import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ensureTips } from '../../../kit/tooltip.js'
import { mount } from './controller.js'
import { Separator } from '@/components/ui/separator'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export default function SplitViewPattern() {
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
      data-component="split-view"
      initial={reduce ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      <CardTitle>
        <h2>可调分栏</h2>
      </CardTitle>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'var(--left,45%) 14px 1fr',
          alignItems: 'center',
        }}
      >
        <span>任务记录</span>
        <Separator
          orientation="vertical"
          tabIndex={0}
          aria-label="调整左栏"
          data-tip="拖动或按左右键调整，双击适配"
          role="separator"
          aria-orientation="vertical"
          aria-valuenow={45}
          aria-valuemin={25}
          aria-valuemax={70}
          style={{
            height: '80px',
            borderLeft: '3px solid var(--yi-line)',
            cursor: 'col-resize',
            touchAction: 'none',
          }}
        />
        <span>当前文件</span>
      </div>
      <Button type="button" variant="ghost">
        适配内容
      </Button>
    </motion.section>
  )
}
